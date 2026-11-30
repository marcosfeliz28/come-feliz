"""Create dark-theme cutouts without changing the approved object pixels.

The approved light masters include a cream studio floor.  A local U2Net pass
is used only to estimate a cleaner alpha matte; RGB comes from the approved
master.  No generative model redraws the objects.
"""

from pathlib import Path

import numpy as np
from PIL import Image
from rembg import new_session, remove
from scipy import ndimage


ROOT = Path(__file__).resolve().parent
FOLDERS = (
    "A1-tu-mes",
    "A2-semaforo",
    "A3-diagnostico",
)
SIZES = (48, 56, 112, 168, 336)


def cutout(source: Image.Image, session, folder: str) -> Image.Image:
    approved = source.convert("RGBA")
    cream = Image.new("RGBA", approved.size, (247, 245, 241, 255))
    cream.alpha_composite(approved)
    estimate = remove(
        cream.convert("RGB"),
        session=session,
        alpha_matting=True,
        alpha_matting_foreground_threshold=240,
        alpha_matting_background_threshold=10,
        alpha_matting_erode_size=5,
    ).convert("RGBA")

    original = np.array(approved, dtype=np.uint8)
    alpha = np.array(estimate, dtype=np.uint8)[:, :, 3]

    # U2Net can retain small detached pieces of the original cast shadow. The
    # approved object is the largest connected foreground component in every
    # A asset, so detached floor islands can be removed without touching its
    # geometry or RGB.
    labels, count = ndimage.label(alpha > 8)
    if count:
        areas = np.bincount(labels.ravel())
        areas[0] = 0
        keep = labels == int(areas.argmax())
        alpha[~keep] = 0

    if folder == "A2-semaforo":
        # U2Net retains one tiny floor spur attached to the left of the base.
        # It sits wholly outside the approved traffic-light silhouette.
        yy, xx = np.indices(alpha.shape)
        alpha[(xx < 250) & (yy > 820)] = 0

    result = original.copy()
    result[:, :, 3] = np.minimum(original[:, :, 3], alpha)
    return Image.fromarray(result, mode="RGBA")


def main() -> None:
    session = new_session("u2net")
    for folder_name in FOLDERS:
        folder = ROOT / folder_name
        source = Image.open(folder / "master-transparent-light-1024.png")
        output = cutout(source, session, folder_name)
        output.save(folder / "master-transparent-dark-1024.png", optimize=True)
        for size in SIZES:
            derivative = output.resize((size, size), Image.Resampling.LANCZOS)
            derivative.save(
                folder / f"master-transparent-dark-{size}.webp",
                "WEBP",
                quality=90,
                method=6,
                lossless=False,
            )


if __name__ == "__main__":
    main()
