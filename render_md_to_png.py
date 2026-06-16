from __future__ import annotations

import sys
import textwrap
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


WIDTH = 1600
PADDING_X = 72
PADDING_Y = 64
LINE_GAP = 10
SECTION_GAP = 22
BG = "white"
FG = "#111111"
MUTED = "#444444"
RULE = "#d9d9d9"
CODE_BG = "#f3f4f6"


def load_font(size: int, bold: bool = False, mono: bool = False) -> ImageFont.FreeTypeFont:
    candidates = []
    if mono:
        candidates.extend(
            [
                r"C:\Windows\Fonts\consola.ttf",
                r"C:\Windows\Fonts\malgun.ttf",
            ]
        )
    elif bold:
        candidates.extend(
            [
                r"C:\Windows\Fonts\malgunbd.ttf",
                r"C:\Windows\Fonts\seguisb.ttf",
                r"C:\Windows\Fonts\arialbd.ttf",
            ]
        )
    else:
        candidates.extend(
            [
                r"C:\Windows\Fonts\malgun.ttf",
                r"C:\Windows\Fonts\segoeui.ttf",
                r"C:\Windows\Fonts\arial.ttf",
            ]
        )

    for path in candidates:
        if Path(path).exists():
            return ImageFont.truetype(path, size=size)
    return ImageFont.load_default()


FONT_H1 = load_font(40, bold=True)
FONT_H2 = load_font(30, bold=True)
FONT_H3 = load_font(24, bold=True)
FONT_BODY = load_font(21)
FONT_BOLD = load_font(21, bold=True)
FONT_CODE = load_font(19, mono=True)


def text_width(draw: ImageDraw.ImageDraw, text: str, font: ImageFont.ImageFont) -> int:
    if not text:
        return 0
    bbox = draw.textbbox((0, 0), text, font=font)
    return bbox[2] - bbox[0]


def line_height(draw: ImageDraw.ImageDraw, font: ImageFont.ImageFont) -> int:
    bbox = draw.textbbox((0, 0), "가Ag", font=font)
    return bbox[3] - bbox[1]


def wrap_text(draw: ImageDraw.ImageDraw, text: str, font: ImageFont.ImageFont, max_width: int) -> list[str]:
    if not text.strip():
        return [""]

    words = text.split(" ")
    lines: list[str] = []
    current = ""

    for word in words:
        trial = word if not current else f"{current} {word}"
        if text_width(draw, trial, font) <= max_width:
            current = trial
            continue

        if current:
            lines.append(current)
            current = ""

        if text_width(draw, word, font) <= max_width:
            current = word
            continue

        chunk = ""
        for ch in word:
            trial = chunk + ch
            if text_width(draw, trial, font) <= max_width:
                chunk = trial
            else:
                if chunk:
                    lines.append(chunk)
                chunk = ch
        current = chunk

    if current:
        lines.append(current)

    return lines or [""]


def parse_line(raw: str):
    stripped = raw.rstrip("\n")
    if stripped.startswith("### "):
        return ("h3", stripped[4:])
    if stripped.startswith("## "):
        return ("h2", stripped[3:])
    if stripped.startswith("# "):
        return ("h1", stripped[2:])
    if stripped.startswith("- "):
        return ("bullet", stripped[2:])
    if stripped[:3].isdigit() and stripped[1:3] == ". ":
        return ("number", stripped)
    if stripped[:2].isdigit() and stripped[1:2] == "." and stripped[2:3] == " ":
        return ("number", stripped)
    if stripped.startswith("|") and stripped.endswith("|"):
        return ("table", stripped)
    if stripped.startswith("```"):
        return ("fence", stripped)
    return ("body", stripped)


def measure_markdown(text: str) -> tuple[int, list[tuple]]:
    img = Image.new("RGB", (WIDTH, 10), BG)
    draw = ImageDraw.Draw(img)
    max_width = WIDTH - (PADDING_X * 2)
    y = PADDING_Y
    rendered: list[tuple] = []
    in_code = False

    for raw in text.splitlines():
        kind, content = parse_line(raw)

        if kind == "fence":
            in_code = not in_code
            y += 8
            continue

        if in_code:
            font = FONT_CODE
            lines = wrap_text(draw, content or " ", font, max_width - 24)
            h = line_height(draw, font)
            rendered.append(("codeblock", lines, font, y))
            y += (len(lines) * (h + LINE_GAP)) + 18
            continue

        if kind == "h1":
            font = FONT_H1
            lines = wrap_text(draw, content, font, max_width)
            h = line_height(draw, font)
            rendered.append((kind, lines, font, y))
            y += len(lines) * (h + 8) + SECTION_GAP
            rendered.append(("rule", [], None, y))
            y += 18
            continue

        if kind == "h2":
            font = FONT_H2
            lines = wrap_text(draw, content, font, max_width)
            h = line_height(draw, font)
            rendered.append((kind, lines, font, y))
            y += len(lines) * (h + 6) + 16
            continue

        if kind == "h3":
            font = FONT_H3
            lines = wrap_text(draw, content, font, max_width)
            h = line_height(draw, font)
            rendered.append((kind, lines, font, y))
            y += len(lines) * (h + 4) + 12
            continue

        if kind == "bullet":
            font = FONT_BODY
            lines = wrap_text(draw, content, font, max_width - 34)
            h = line_height(draw, font)
            rendered.append((kind, lines, font, y))
            y += len(lines) * (h + LINE_GAP) + 4
            continue

        if kind == "number":
            font = FONT_BODY
            lines = wrap_text(draw, content, font, max_width - 34)
            h = line_height(draw, font)
            rendered.append((kind, lines, font, y))
            y += len(lines) * (h + LINE_GAP) + 4
            continue

        if kind == "table":
            font = FONT_CODE
            lines = wrap_text(draw, content, font, max_width)
            h = line_height(draw, font)
            rendered.append((kind, lines, font, y))
            y += len(lines) * (h + 6) + 2
            continue

        if not content.strip():
            y += 14
            continue

        font = FONT_BODY
        lines = wrap_text(draw, content, font, max_width)
        h = line_height(draw, font)
        rendered.append((kind, lines, font, y))
        y += len(lines) * (h + LINE_GAP) + 4

    return y + PADDING_Y, rendered


def render_markdown_to_png(md_path: Path) -> Path:
    text = md_path.read_text(encoding="utf-8")
    height, rendered = measure_markdown(text)
    img = Image.new("RGB", (WIDTH, max(height, 400)), BG)
    draw = ImageDraw.Draw(img)
    max_width = WIDTH - (PADDING_X * 2)

    for kind, lines, font, y in rendered:
        if kind == "rule":
            draw.line((PADDING_X, y, WIDTH - PADDING_X, y), fill=RULE, width=2)
            continue

        if kind == "codeblock":
            h = line_height(draw, font)
            block_h = len(lines) * (h + LINE_GAP) + 12
            draw.rounded_rectangle(
                (PADDING_X, y - 6, WIDTH - PADDING_X, y - 6 + block_h),
                radius=10,
                fill=CODE_BG,
            )
            cy = y
            for line in lines:
                draw.text((PADDING_X + 12, cy), line, font=font, fill=FG)
                cy += h + LINE_GAP
            continue

        h = line_height(draw, font)
        fill = FG
        x = PADDING_X

        if kind == "table":
            fill = MUTED

        if kind == "bullet":
            for idx, line in enumerate(lines):
                bx = PADDING_X + 8
                tx = PADDING_X + 32
                if idx == 0:
                    draw.text((bx, y), "•", font=FONT_BOLD, fill=FG)
                draw.text((tx, y + idx * (h + LINE_GAP)), line, font=font, fill=fill)
            continue

        if kind == "number":
            first = lines[0]
            num, rest = first.split(" ", 1) if " " in first else (first, "")
            draw.text((PADDING_X, y), num, font=FONT_BOLD, fill=FG)
            wrapped_rest = wrap_text(draw, rest, font, max_width - 40)
            for idx, line in enumerate(wrapped_rest):
                draw.text((PADDING_X + 40, y + idx * (h + LINE_GAP)), line, font=font, fill=fill)
            for extra_idx, line in enumerate(lines[1:], start=len(wrapped_rest)):
                draw.text((PADDING_X + 40, y + extra_idx * (h + LINE_GAP)), line, font=font, fill=fill)
            continue

        for idx, line in enumerate(lines):
            draw.text((x, y + idx * (h + (8 if kind == "h1" else 6 if kind == "h2" else 4 if kind == "h3" else LINE_GAP))), line, font=font, fill=fill)

    out_path = md_path.with_suffix(".png")
    img.save(out_path)
    return out_path


def main(argv: list[str]) -> int:
    if len(argv) < 2:
        print("Usage: render_md_to_png.py <file1.md> [file2.md ...]")
        return 1

    for arg in argv[1:]:
        out = render_markdown_to_png(Path(arg))
        print(out)
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))
