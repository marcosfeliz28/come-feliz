using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Imaging;
using System.IO;
using System.Runtime.InteropServices;

public static class SplitLogoLayers
{
    private sealed class Component
    {
        public int Label;
        public int Count;
    }

    public static void Export(string sourcePath, string outputDirectory)
    {
        using (var loaded = new Bitmap(sourcePath))
        using (var source = loaded.Clone(new Rectangle(0, 0, loaded.Width, loaded.Height), PixelFormat.Format32bppArgb))
        {
            int width = source.Width;
            int height = source.Height;
            var labels = new int[width * height];
            var components = new List<Component>();
            int nextLabel = 0;
            var queue = new Queue<int>();

            var rect = new Rectangle(0, 0, width, height);
            var sourceData = source.LockBits(rect, ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
            int stride = Math.Abs(sourceData.Stride);
            var sourceBytes = new byte[stride * height];
            Marshal.Copy(sourceData.Scan0, sourceBytes, 0, sourceBytes.Length);
            source.UnlockBits(sourceData);

            for (int y = 0; y < height; y++)
            {
                for (int x = 0; x < width; x++)
                {
                    int index = y * width + x;
                    if (labels[index] != 0 || sourceBytes[y * stride + x * 4 + 3] == 0) continue;

                    nextLabel++;
                    int count = 0;
                    labels[index] = nextLabel;
                    queue.Enqueue(index);
                    while (queue.Count > 0)
                    {
                        int current = queue.Dequeue();
                        count++;
                        int cy = current / width;
                        int cx = current - cy * width;
                        for (int dy = -1; dy <= 1; dy++)
                        {
                            for (int dx = -1; dx <= 1; dx++)
                            {
                                if (dx == 0 && dy == 0) continue;
                                int nx = cx + dx;
                                int ny = cy + dy;
                                if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
                                int ni = ny * width + nx;
                                if (labels[ni] != 0 || sourceBytes[ny * stride + nx * 4 + 3] == 0) continue;
                                labels[ni] = nextLabel;
                                queue.Enqueue(ni);
                            }
                        }
                    }
                    components.Add(new Component { Label = nextLabel, Count = count });
                }
            }

            components.Sort((a, b) => b.Count.CompareTo(a.Count));
            if (components.Count < 2) throw new InvalidDataException("No se detectaron C y F como componentes independientes.");
            int cLabel = components[0].Label;
            int fLabel = components[1].Label;

            using (var cLayer = new Bitmap(width, height, PixelFormat.Format32bppArgb))
            using (var fLayer = new Bitmap(width, height, PixelFormat.Format32bppArgb))
            using (var shadowLayer = new Bitmap(width, height, PixelFormat.Format32bppArgb))
            {
                var cBytes = new byte[sourceBytes.Length];
                var fBytes = new byte[sourceBytes.Length];
                var shadowBytes = new byte[sourceBytes.Length];
                for (int y = 0; y < height; y++)
                {
                    for (int x = 0; x < width; x++)
                    {
                        int index = y * width + x;
                        int label = labels[index];
                        if (label == 0) continue;
                        int offset = y * stride + x * 4;
                        int b = sourceBytes[offset];
                        int g = sourceBytes[offset + 1];
                        int r = sourceBytes[offset + 2];
                        int a = sourceBytes[offset + 3];
                        int luminance = (int)(0.2126 * r + 0.7152 * g + 0.0722 * b);
                        bool isContactShadow = label == cLabel && y >= 936 && luminance < 70;
                        byte[] target = isContactShadow || (label != cLabel && label != fLabel)
                            ? shadowBytes
                            : (label == cLabel ? cBytes : fBytes);
                        target[offset] = sourceBytes[offset];
                        target[offset + 1] = sourceBytes[offset + 1];
                        target[offset + 2] = sourceBytes[offset + 2];
                        target[offset + 3] = sourceBytes[offset + 3];
                    }
                }

                CopyBytes(cLayer, rect, cBytes);
                CopyBytes(fLayer, rect, fBytes);
                CopyBytes(shadowLayer, rect, shadowBytes);

                Directory.CreateDirectory(outputDirectory);
                cLayer.Save(Path.Combine(outputDirectory, "03-C-only-1024.png"), ImageFormat.Png);
                fLayer.Save(Path.Combine(outputDirectory, "04-F-only-1024.png"), ImageFormat.Png);
                shadowLayer.Save(Path.Combine(outputDirectory, "05-shadow-only-1024.png"), ImageFormat.Png);
            }
        }
    }

    private static void CopyBytes(Bitmap bitmap, Rectangle rect, byte[] bytes)
    {
        var data = bitmap.LockBits(rect, ImageLockMode.WriteOnly, PixelFormat.Format32bppArgb);
        Marshal.Copy(bytes, 0, data.Scan0, bytes.Length);
        bitmap.UnlockBits(data);
    }

    public static long CountRecompositionMismatches(string sourcePath, string cPath, string fPath, string shadowPath)
    {
        byte[] source = ReadBytes(sourcePath, out int width, out int height, out int stride);
        byte[] c = ReadBytes(cPath, out int cw, out int ch, out int cs);
        byte[] f = ReadBytes(fPath, out int fw, out int fh, out int fs);
        byte[] shadow = ReadBytes(shadowPath, out int sw, out int sh, out int ss);
        if (width != cw || width != fw || width != sw || height != ch || height != fh || height != sh || stride != cs || stride != fs || stride != ss)
            throw new InvalidDataException("Las capas no comparten dimensiones y stride.");

        long mismatches = 0;
        for (int y = 0; y < height; y++)
        {
            for (int x = 0; x < width; x++)
            {
                int offset = y * stride + x * 4;
                byte[] selected = c[offset + 3] != 0 ? c : (f[offset + 3] != 0 ? f : shadow);
                if (selected[offset] != source[offset] || selected[offset + 1] != source[offset + 1] || selected[offset + 2] != source[offset + 2] || selected[offset + 3] != source[offset + 3]) mismatches++;
            }
        }
        return mismatches;
    }

    public static long CountNonOpaque(string path)
    {
        byte[] bytes = ReadBytes(path, out int width, out int height, out int stride);
        long count = 0;
        for (int y = 0; y < height; y++)
            for (int x = 0; x < width; x++)
                if (bytes[y * stride + x * 4 + 3] != 255) count++;
        return count;
    }

    private static byte[] ReadBytes(string path, out int width, out int height, out int stride)
    {
        using (var loaded = new Bitmap(path))
        using (var bitmap = loaded.Clone(new Rectangle(0, 0, loaded.Width, loaded.Height), PixelFormat.Format32bppArgb))
        {
            width = bitmap.Width;
            height = bitmap.Height;
            var rect = new Rectangle(0, 0, width, height);
            var data = bitmap.LockBits(rect, ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
            stride = Math.Abs(data.Stride);
            var bytes = new byte[stride * height];
            Marshal.Copy(data.Scan0, bytes, 0, bytes.Length);
            bitmap.UnlockBits(data);
            return bytes;
        }
    }
}
