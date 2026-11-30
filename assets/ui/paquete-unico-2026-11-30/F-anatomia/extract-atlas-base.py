from __future__ import annotations

from pathlib import Path

from PIL import Image
from rembg import new_session, remove


HERE = Path(__file__).resolve().parent
SOURCE = HERE.parents[1] / "h4" / "atlas-base-muestra.webp"
OUTPUTS = (
    ("65-anatomia-frontal.png", (0, 0, 512, 1024)),
    ("66-anatomia-posterior.png", (512, 0, 1024, 1024)),
)


def main() -> None:
    source = Image.open(SOURCE).convert("RGB")
    if source.size != (1024, 1024):
        raise ValueError(f"Unexpected source size: {source.size}")

    session = new_session("u2net_human_seg")
    for filename, box in OUTPUTS:
        crop = source.crop(box)
        rgba = remove(
            crop,
            session=session,
            alpha_matting=True,
            alpha_matting_foreground_threshold=235,
            alpha_matting_background_threshold=20,
            alpha_matting_erode_size=3,
        ).convert("RGBA")
        alpha = rgba.getchannel("A")
        subject_box = alpha.getbbox()
        if subject_box is None:
            raise ValueError(f"No subject extracted for {filename}")
        subject = rgba.crop(subject_box)
        scale = min(720 / subject.width, 1900 / subject.height)
        subject = subject.resize(
            (round(subject.width * scale), round(subject.height * scale)),
            Image.Resampling.LANCZOS,
        )
        canvas = Image.new("RGBA", (1024, 2048), (0, 0, 0, 0))
        x = (canvas.width - subject.width) // 2
        y = 1924 - subject.height
        canvas.alpha_composite(subject, (x, y))
        canvas.save(HERE / filename, format="PNG", optimize=True)


if __name__ == "__main__":
    main()
