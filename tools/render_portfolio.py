#!/usr/bin/env python3
"""Render the static Project 5 portfolio pages from the record in this file.

The graded site is the HTML at the repo root. Run from anywhere:

    python3 tools/render_portfolio.py

Images under 400px on the short side are not written. Concept plates in
public/plates stay out of the ten pieces.
"""

from __future__ import annotations

import html
import os
import re
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
FILES = PUBLIC / "files"
SITE = "https://aaron-torrence.pages.dev"
ASSET = "3"
SHELL = "15"

PAPER = (244, 239, 230)
INK = (28, 25, 23)
CARD = (255, 252, 247)
MUTED = (92, 86, 78)


def font(size: int, bold: bool = False) -> ImageFont.ImageFont:
    names = (
        ["Georgia Bold.ttf", "Times New Roman Bold.ttf"]
        if bold
        else ["Georgia.ttf", "Times New Roman.ttf"]
    )
    base = Path("/System/Library/Fonts/Supplemental")
    for name in names:
        path = base / name
        if path.exists():
            return ImageFont.truetype(str(path), size)
    return ImageFont.load_default()


def save_jpeg(image: Image.Image, path: Path, min_edge: int = 400) -> None:
    image = image.convert("RGB")
    if min(image.size) < min_edge:
        raise SystemExit(f"{path.name} is {image.size}, short edge under {min_edge}")
    path.parent.mkdir(parents=True, exist_ok=True)
    image.save(path, "JPEG", quality=88, optimize=True)


def make_images() -> None:
    woods_path = PUBLIC / "stills" / "aaron-woods-grade.jpg"
    if not woods_path.exists():
        woods_path = PUBLIC / "stills" / "aaron-woods.webp"
    woods = ImageOps.exif_transpose(Image.open(woods_path)).convert("RGB")
    width, height = woods.size
    upper_h = max(480, int(height * 0.46))
    lower_h = max(460, int(height * 0.45))
    upper = woods.crop((0, 0, width, upper_h))
    lower = woods.crop((0, height - lower_h, width, height))
    save_jpeg(upper, FILES / "bare-trees-branches.jpg")
    save_jpeg(lower, FILES / "bare-trees-gear.jpg")

    poster_src = Path(
        "/Users/Maverick/Desktop/UMGC/Fall 2026/Illustrator Class/project4/Aaron Torrence National Parks Poster.png"
    )
    poster = Image.open(poster_src)
    if poster.mode == "RGBA":
        flat = Image.new("RGB", poster.size, PAPER)
        flat.paste(poster, mask=poster.split()[-1])
        poster = flat
    else:
        poster = poster.convert("RGB")
    save_jpeg(poster, FILES / "yosemite.jpg")


def wrap(draw: ImageDraw.ImageDraw, text: str, face: ImageFont.ImageFont, width: int) -> list[str]:
    words = text.split()
    lines: list[str] = []
    current = ""
    for word in words:
        trial = word if not current else f"{current} {word}"
        if draw.textlength(trial, font=face) <= width:
            current = trial
        else:
            if current:
                lines.append(current)
            current = word
    if current:
        lines.append(current)
    return lines


def draw_storyboard(path: Path) -> None:
    image = Image.new("RGB", (1800, 1120), PAPER)
    draw = ImageDraw.Draw(image)
    title = font(54, bold=True)
    label = font(28, bold=True)
    small = font(22)
    draw.text((72, 48), "Portfolio site structure", font=title, fill=INK)
    draw.text((72, 118), "Storyboard  ·  five frames  ·  2026", font=small, fill=MUTED)
    panels = [
        ("01", "Home", "Name, selected work, and the approach. Light, then story, then systems."),
        ("02", "Work", "Ten numbered pieces. Filter by medium. Each card links to the full record."),
        ("03", "Piece", "Media first. Then year, class, collaboration, contribution, and the synopsis."),
        ("04", "About", "The person, the path, and the career-goals paragraph."),
        ("05", "Contact", "Name, city, phone, email, and the resume."),
    ]
    card_w, card_h = 300, 820
    gap = 36
    x0, y0 = 72, 190
    for index, (number, name, copy) in enumerate(panels):
        x = x0 + index * (card_w + gap)
        draw.rounded_rectangle((x, y0, x + card_w, y0 + card_h), radius=6, fill=CARD, outline=INK, width=2)
        draw.text((x + 24, y0 + 28), number, font=font(22), fill=MUTED)
        draw.text((x + 24, y0 + 68), name, font=label, fill=INK)
        y = y0 + 140
        for line in wrap(draw, copy, small, card_w - 48):
            draw.text((x + 24, y), line, font=small, fill=INK)
            y += 32
        bar_y = y0 + 420
        for _ in range(4):
            draw.rectangle((x + 24, bar_y, x + card_w - 24, bar_y + 18), fill=(217, 210, 198))
            bar_y += 36
    save_jpeg(image, path)


def draw_process(path: Path) -> None:
    image = Image.new("RGB", (1800, 1100), PAPER)
    draw = ImageDraw.Draw(image)
    draw.text((72, 56), "Light, story, systems", font=font(54, bold=True), fill=INK)
    draw.text((72, 128), "Process documentation  ·  2026", font=font(22), fill=MUTED)
    panels = [
        ("01", "Light", "Exposure is a decision. A frame or a page starts by choosing what is seen."),
        ("02", "Story", "People remember a cut, a still, or a room that felt considered."),
        ("03", "Systems", "Cameras, pages, and calendars. The work is to make the standard repeatable."),
    ]
    card_w = 500
    x0, y0 = 72, 230
    for index, (number, name, copy) in enumerate(panels):
        x = x0 + index * (card_w + 48)
        draw.rounded_rectangle((x, y0, x + card_w, 980), radius=6, fill=CARD, outline=INK, width=2)
        draw.text((x + 36, y0 + 36), number, font=font(22), fill=MUTED)
        draw.text((x + 36, y0 + 88), name, font=font(64, bold=True), fill=INK)
        y = y0 + 200
        for line in wrap(draw, copy, font(28), card_w - 72):
            draw.text((x + 36, y), line, font=font(28), fill=INK)
            y += 42
    save_jpeg(image, path)


def e(text: str) -> str:
    return html.escape(text, quote=True)


def words(text: str) -> int:
    return len(text.split())


PIECES = [
    {
        "n": 1,
        "slug": "health-wellness",
        "lane": "storyboard",
        "title": "Visual Systems for Health & Wellness",
        "year": "2026",
        "klass": "WDDE 495 capstone. The boards began as the November 2026 portfolio proposal.",
        "collab": "Individual",
        "contribution": "Aaron Torrence sequenced the seven frames and wrote the piece for the capstone. No co-author is credited. The PDF export carries a Canva file stamp; the portfolio credits Aaron.",
        "media": "Storyboard. Seven-page PDF plus the cover still. Laid out for the screen.",
        "blurb": "A seven-page storyboard for visual systems aimed at fitness, physical therapy, hormone therapy, and weight-loss clinics.",
        "synopsis": (
            "This storyboard is the order a wellness visitor should feel before they read a word. "
            "It opens on a calm home promise, then an about frame, then four concept clinics for fitness, "
            "physical therapy, hormone therapy, and weight loss. A case study, a motion-and-sound frame, "
            "a therapy-plan screen, and a contact frame finish the pass. Trust, in this piece, is a visual "
            "system: quiet type, room to breathe, and a path a person can follow. The clinic names in the "
            "file are concepts for the boards, not operating businesses. Aaron does not diagnose or prescribe. "
            "The work shows how a small practice can look considered."
        ),
        "image": "/public/files/health-wellness-storyboard.jpg",
        "alt": "Storyboard cover: Visual Systems for Health and Wellness",
        "plate": "",
        "hero": "",
        "tags": ["Storyboard", "Individual", "WDDE 495"],
        "frames": [],
        "actions": [
            ("/public/files/health-wellness-portfolio-storyboard.pdf", "Download the storyboard", True),
            ("/public/files/health-wellness-portfolio-storyboard.pdf", "Open the PDF", False),
        ],
    },
    {
        "n": 2,
        "slug": "kairos",
        "lane": "web",
        "title": "Kairos Rejuvenation Website",
        "year": "2026",
        "klass": "None. This is the live clinic site, not a class exercise.",
        "collab": "Collaborative",
        "contribution": "Aaron Torrence designed and built the public website, including the page structure, the screens shown here, and the path into booking. Dr. Kristina Torrence is Medical Director and co-owner. Clinical decisions are hers. Aaron does not diagnose or prescribe.",
        "media": "Website. Screenshots of the live pages at kairosrejuvenation.com.",
        "blurb": "The public website for the Hagerstown clinic: a home page, care paths, published pricing, and a way to book.",
        "synopsis": (
            "The Kairos Rejuvenation website is a visual system in daily use. The home page leads with "
            "the clinic name, a plain promise, and a way to book. Care paths, published pricing, labs, "
            "and telehealth each have a page, and a visit continues in the clinic scheduler. These frames "
            "are the live site, not a mockup. The piece communicates operational clarity. A person should "
            "know where they are, what is offered, and how to take the next step without hunting. "
            "Dr. Kristina Torrence is the Medical Director. Aaron designed and built the site. He does "
            "not diagnose or prescribe."
        ),
        "image": "/public/files/kairos-home.jpg",
        "alt": "Kairos Rejuvenation home page, with the clinic name and a way to book",
        "plate": "plate-top",
        "hero": "story-hero-top",
        "tags": ["Website", "Collaborative", "Hagerstown"],
        "frames": [
            ("/public/files/kairos-services.jpg", "Services page on the live site", "Services"),
            ("/public/files/kairos-pricing.jpg", "Pricing page with published rates", "Pricing"),
        ],
        "actions": [
            ("https://www.kairosrejuvenation.com", "Open the live site", False),
            ("/work/kairos-films/", "Client films", False),
        ],
    },
    {
        "n": 3,
        "slug": "bare-trees",
        "lane": "still",
        "title": "Bare Trees",
        "year": "2026",
        "klass": "None.",
        "collab": "Individual",
        "contribution": "Aaron Torrence made the photograph and the two crops. No one else shot or retouched it.",
        "media": "Photography. One black-and-white winter photograph, plus an upper crop and a lower crop.",
        "blurb": "One winter photograph, read three ways: the person in the trees, the upper frame, and the pack.",
        "synopsis": (
            "Bare Trees is a black-and-white study from one winter photograph. The full frame holds "
            "Aaron in the trees. The upper crop stays with the branches and the top of that frame. "
            "The lower crop stays with the jacket and the pack. The series is about winter light and "
            "a body that went outside: bare branches, a bright sky, and gear that says the walk already "
            "happened. Nothing is pulled from another day. One exposure, read three ways, shows how a "
            "crop changes what a still says. The three frames stay with that one walk, from the "
            "branches to the pack."
        ),
        "image": "/public/stills/aaron-woods-grade.jpg",
        "alt": "Aaron Torrence in a winter woods, bare trees behind him",
        "plate": "plate-portrait",
        "hero": "story-hero-portrait",
        "tags": ["Photography", "Individual"],
        "frames": [
            ("/public/files/bare-trees-branches.jpg", "Upper crop of the winter photograph, bare branches behind the hat", "Upper frame"),
            ("/public/files/bare-trees-gear.jpg", "Lower crop of the same photograph, jacket, collar, and pack strap", "Jacket and pack"),
        ],
        "actions": [],
    },
    {
        "n": 4,
        "slug": "65-on-the-table",
        "lane": "still",
        "title": "65 on the table",
        "year": "2026",
        "klass": "None.",
        "collab": "Individual",
        "contribution": "Aaron Torrence made the still and the closer crop of the lens. The fifteen-second study on this page treats that subject. It is not footage of the camera in the photograph.",
        "media": "Photography, plus a 15-second motion study. One camera still, a crop centered on the lens, and the study.",
        "blurb": "A camera study. One still of an Irix 65mm on a Lumix, a closer crop of the glass, and a fifteen-second move into the lens.",
        "synopsis": (
            "65 on the table is a camera study. The photograph is one real still: an Irix 65mm on a Lumix, "
            "at rest on a table. The wide frame shows the kit. The closer frame crops to the barrel and "
            "the glass. A fifteen-second study then moves across that idea, from the lens on the table "
            "into the glass. What it communicates is the tool before the shot. Metal, glass, and a decision "
            "about light that has not been made yet. The still is the record. The moving study asks a viewer "
            "to look at the instrument as an object with weight."
        ),
        "study": {
            "file": "/public/files/65-on-the-table.mp4",
            "poster": "/public/files/65-on-the-table.jpg",
            "width": 1248,
            "height": 704,
            "label": "Fifteen-second study of a lens on a table, moving into the glass",
            "caption": "A fifteen-second study of the same subject. It is not the photograph above.",
        },
        "image": "/public/stills/irix-65-grade.jpg",
        "alt": "Black and white still of an Irix 65mm lens on a Lumix, on a table",
        "plate": "",
        "hero": "",
        "tags": ["Photography", "Individual", "Camera study"],
        "frames": [
            ("/public/files/irix-65-lens.jpg", "Crop of the same still, centered on the Irix 65mm lens", "The lens"),
        ],
        "actions": [],
    },
    {
        "n": 5,
        "slug": "the-studio",
        "lane": "identity",
        "title": "The Studio",
        "year": "2026",
        "klass": "None.",
        "collab": "Individual",
        "contribution": "Aaron Torrence directed this studio still from his own portrait. It shows the working room he wants a client to picture: a cinema camera, a green screen, storyboards, and projects on the wall. It is not a photograph of a rented stage.",
        "media": "Studio still. One directed photograph of a small home film room.",
        "blurb": "A small home studio: a cinema camera, a green screen, storyboards, and work in progress on the wall.",
        "synopsis": (
            "The Studio is a still of a small home film room, made so a client can see the practice "
            "before a project starts. Aaron stands with a cinema camera on a tripod. A green screen is "
            "lit behind him. Storyboard frames and working stills cover the wall, and a monitor holds "
            "color bars where a timeline would sit. The piece communicates a working room: light, a "
            "camera, pictures in progress, and a place to shoot. It is a directed studio still for this "
            "portfolio, built from his portrait. It is not a photograph of a rented stage."
        ),
        "image": "/public/files/the-studio.jpg",
        "alt": "Aaron Torrence in a small home studio, beside a cinema camera and a green screen",
        "plate": "",
        "hero": "",
        "tags": ["Identity", "Individual"],
        "frames": [],
        "actions": [],
    },
    {
        "n": 6,
        "slug": "beside-the-lamp",
        "lane": "still",
        "title": "Beside the Lamp",
        "year": "2026",
        "klass": "None.",
        "collab": "Individual",
        "contribution": "Aaron Torrence is the subject and the photographer of the original portrait. The animated avatar was made from that same photograph, keeping his face, cap, plaid shirt, pose, and the lamp.",
        "media": "Photography and an animated-style avatar. The original portrait beside the anime still.",
        "blurb": "The photograph beside a Japanese anime avatar drawn from it, so a client can see the person and the character.",
        "synopsis": (
            "Beside the Lamp sets one interior photograph next to an animated avatar drawn from it. "
            "In the photograph, Aaron sits in a cap and plaid shirt beside a floor lamp, with warm "
            "window light and a patterned wall. The avatar keeps that pose, that lamp, and that face, "
            "and redraws them as a Japanese anime still. Shown together, the pair tells a client that "
            "a real person can become a character without losing who they are. The photograph is the "
            "source. The avatar is the translation. One frame is not a substitute for the other. "
            "A finished print of this same sitting is the portrait on About."
        ),
        "image": "/public/stills/aaron-portrait.jpg",
        "alt": "Aaron Torrence, in a cap and plaid shirt, beside a floor lamp",
        "plate": "plate-portrait",
        "hero": "",
        "pair": [
            ("/public/stills/aaron-portrait.jpg", "The original photograph of Aaron Torrence beside a floor lamp", "Photograph"),
            ("/public/files/beside-the-lamp-anime.jpg", "Japanese anime avatar of Aaron Torrence beside the same lamp", "Animated avatar"),
        ],
        "tags": ["Photography", "Individual"],
        "frames": [],
        "actions": [],
    },
    {
        "n": 7,
        "slug": "yosemite",
        "lane": "design",
        "title": "Yosemite",
        "year": "2026",
        "klass": "WDDE 320, Illustration Graphics, Project 4.",
        "collab": "Individual",
        "contribution": "Aaron Torrence designed the 11-by-17 poster in Adobe Illustrator: the landscape, the badge, the type, and the color. No collaborator is credited in the artist statement.",
        "media": "Graphic design. Adobe Illustrator. One poster, shown here as a still.",
        "blurb": "An 11-by-17 Yosemite poster from WDDE 320, drawn to read like a vintage park print.",
        "synopsis": (
            "Yosemite is an 11-by-17 poster from Illustration Graphics, built to read like a vintage "
            "national-park print. The full poster is shown here, from the bear badge at the top to the "
            "park name along the bottom. Half Dome, the falls, the river, and the pines carry the place. "
            "A short palette does the work: teal sky, warm light on the rock, cyan water, and a pine "
            "standing in for the letter I in the title. It communicates a place from across a room, "
            "closer to older park prints than to a photograph. The order is the badge, the dome, "
            "the water, then the title."
        ),
        "image": "/public/files/yosemite.jpg",
        "alt": "Full Yosemite poster, from the bear badge at the top to the park name along the bottom",
        "plate": "plate-full",
        "hero": "story-hero-full",
        "tags": ["Poster", "Individual", "WDDE 320"],
        "frames": [],
        "actions": [],
    },
    {
        "n": 8,
        "slug": "galactic-dash",
        "lane": "game",
        "title": "Galactic Dash",
        "year": "2026",
        "klass": "CMST 315, Game Design, Project 4. Built in Unity.",
        "collab": "Individual",
        "contribution": "Aaron Torrence designed Galactic Dash and built the Unity project: ship control, asteroids and enemy drones, collectible stars, score and lives, and the Project 4 playable build. Course-library models and sounds are materials inside the project.",
        "media": "Unity game. A screenshot of the running Mac build, plus the original design sketch.",
        "blurb": "A top-down Unity game. Fly the ship, collect stars, and dodge what falls from the top of the screen.",
        "synopsis": (
            "Galactic Dash is a top-down space game from CMST 315 Game Design, built in Unity and "
            "finished as a playable Mac build. The player flies a ship with the arrow keys or W, A, S, "
            "and D, dodging asteroids and enemy drones while collecting stars. The score rises as stars "
            "are gathered and time passes. The run ends when the ship collides and no lives remain. "
            "What the piece communicates is a complete loop: move, survive, collect, and fail in a way "
            "a player can feel. The pencil sketch is the first plan. The screenshot is the Project 4 "
            "build running."
        ),
        "image": "/public/files/galactic-dash.jpg",
        "alt": "Yellow spaceship in Galactic Dash, flying through open space with blue shots behind it",
        "plate": "",
        "hero": "",
        "tags": ["Game", "Individual", "CMST 315"],
        "frames": [
            ("/public/files/galactic-dash-sketch.jpg", "Pencil sketch of Galactic Dash, a top-down ship, stars, and asteroids", "Design sketch"),
        ],
        "actions": [],
    },
    {
        "n": 9,
        "slug": "kairos-rack-cards",
        "lane": "design",
        "title": "Kairos Rack Cards",
        "year": "2026",
        "klass": "None. Client print work for Kairos Rejuvenation.",
        "collab": "Collaborative",
        "contribution": "Aaron Torrence designed the five rack cards: the poster treatments, the type, and the layout. Dr. Kristina Torrence is the physician named on the cards and the Medical Director. Aaron does not diagnose or prescribe.",
        "media": "Print. Five movie-poster rack cards for the clinic.",
        "blurb": "Five rack cards for Kairos Rejuvenation, each treated like a movie poster.",
        "synopsis": (
            "These rack cards are print pieces for Kairos Rejuvenation, each built like a movie poster. "
            "One treats IV hydration as a rain-soaked city at night. One puts the service menu under a "
            "figure rising through blue water. One is a warm portrait for hormone therapy for women, "
            "with a road reflected in a pair of glasses. One splits medical aesthetics into black and "
            "white. One sets hormone therapy for men inside a gold mountain profile. Aaron designed "
            "the treatments and the type. Dr. Kristina Torrence is the physician on the cards. Aaron "
            "does not diagnose or prescribe."
        ),
        "image": "/public/files/rack-aesthetics.jpg",
        "alt": "Kairos Rejuvenation rack card, a black-and-white portrait split by feathers, titled Beauty in Balance",
        "plate": "plate-full",
        "hero": "story-hero-full",
        "tags": ["Print", "Collaborative", "Kairos"],
        "frame_row": "rack",
        "frames": [
            ("/public/files/rack-iv.jpg", "Dark, rain-soaked city rack card for Kairos IV hydration", "IV hydration"),
            ("/public/files/rack-menu.jpg", "Underwater rack card for the Kairos service menu", "Service menu"),
            ("/public/files/rack-women.jpg", "Warm portrait rack card for hormone therapy for women", "Hormone therapy for women"),
            ("/public/files/rack-men.jpg", "Gold mountain profile rack card for hormone therapy for men", "Hormone therapy for men"),
        ],
        "actions": [("https://www.kairosrejuvenation.com", "Open the live site", False)],
    },
    {
        "n": 10,
        "slug": "light-story-systems",
        "lane": "process",
        "title": "Light, Story, Systems",
        "year": "2026",
        "klass": "WDDE 495, Project 5. Process sequence for this portfolio.",
        "collab": "Individual",
        "contribution": "Aaron Torrence made this Canva sequence. It moves through the three decisions that order the other pieces: light, story, and systems.",
        "media": "Canva sequence. A 15-second film and the three stills.",
        "blurb": "A short Canva film of the method. Light first, then story, then the system that makes it repeatable.",
        "synopsis": (
            "Light, Story, Systems is a short Canva sequence for the method behind the portfolio. "
            "Light is the first decision, a lamp and a window choosing what is seen. Story is the "
            "second, a person at a window, a frame someone can remember. Systems is the third, a "
            "camera, a notebook, and a calendar that make the standard repeatable. The sequence "
            "moves, so the method is not only a diagram. Generative tools can rough a board, and "
            "they sit inside the sequence. They do not replace it. Exposure, then narrative, then "
            "the build. The small handwriting in the notebook is texture, not a shooting script."
        ),
        "image": "/public/files/light-story-systems.jpg",
        "alt": "A tungsten lamp and window light, with the word Light",
        "plate": "",
        "hero": "",
        "video": "/public/files/light-story-systems.mp4",
        "video_width": 1920,
        "video_height": 1080,
        "tags": ["Process", "Individual", "WDDE 495"],
        "frames": [
            ("/public/files/light-story.jpg", "A person at a window in warm light, with the word Story", "Story"),
            ("/public/files/light-systems.jpg", "A camera, a notebook, and a calendar, with the word Systems", "Systems"),
        ],
        "actions": [
            ("https://canva.link/8b37r5si7v8x6qc", "Open the Canva design", False),
            ("/record/", "Read all ten synopses", False),
        ],
    },
]

# Client films. Not part of the ten numbered pieces. Years are the dates on the files.
FILMS = [
    {
        "slug": "heros-journey",
        "title": "A Hero's Journey to Peak Health",
        "year": "2024",
        "runtime": "5:57",
        "width": 712,
        "height": 400,
        "file": "/public/films/heros-journey.mp4",
        "poster": "/public/films/heros-journey.jpg",
        "alt": "A man seated in the Kairos Rejuvenation lobby, with the clinic logo on the wall",
        "note": "A longer film set in the clinic. This frame is a seated conversation in the lobby. The full film runs 8 minutes 25 seconds. This cut stops at 5:57, on a pause.",
    },
    {
        "slug": "unwanted-hair",
        "title": "Say Goodbye to Unwanted Hair at Kairos Rejuvenation",
        "year": "2024",
        "runtime": "0:35",
        "width": 1280,
        "height": 720,
        "file": "/public/films/unwanted-hair.mp4?v=4",
        "poster": "/public/films/unwanted-hair.jpg?v=4",
        "alt": "Title card reading Diolaze Hair Removal, over a treatment-room scene",
        "note": "A short promotion. The frame shows a hair-removal handpiece in a treatment room, with the treatment name on screen.",
    },
    {
        "slug": "ipl-treatment",
        "title": "Transform Your Skin with IPL Treatment",
        "year": "2024",
        "runtime": "0:16",
        "width": 1280,
        "height": 720,
        "file": "/public/films/ipl-treatment.mp4",
        "poster": "/public/films/ipl-treatment.jpg",
        "alt": "A gloved hand holding an IPL handpiece above a person's hand, with the words Rejuvenate Your Skin",
        "note": "A short promotion. A gloved hand holds an IPL handpiece, and the clinic name sits in the corner.",
    },
    {
        "slug": "celebrate-health",
        "title": "Celebrate Health and Joy",
        "year": "2024",
        "runtime": "0:29",
        "width": 1280,
        "height": 720,
        "file": "/public/films/celebrate-health.mp4",
        "poster": "/public/films/celebrate-health.jpg",
        "alt": "A child sitting on a backyard slip-and-slide, with a short line of type over the frame",
        "note": "A short film of ordinary life outdoors. This frame is a child on a slip-and-slide.",
    },
    {
        "slug": "harvesting-joy",
        "title": "Harvesting Joy: Nourishing Life from the Inside Out",
        "year": "2025",
        "runtime": "0:27",
        "width": 1280,
        "height": 720,
        "file": "/public/films/harvesting-joy.mp4",
        "poster": "/public/films/harvesting-joy.jpg",
        "alt": "A child holding fruit beside a citrus tree, with a line about nourishment on screen",
        "note": "A short film in a garden. This frame is a child holding fruit beside a citrus tree.",
    },
]

GOALS = (
    "I am building a practice that can hold a frame, a site, and the system that lets a small "
    "business repeat that standard. The path runs through television and film, including BET, "
    "then Army Special Operations and later government work, and now through the Web and Digital "
    "Design program at University of Maryland Global Campus. What I care about is the pipeline. "
    "Footage, a photograph, or a rough interface has to become something a person can follow. "
    "The tools around that pipeline are changing. Generative models can rough out a board or a "
    "line of interface copy. Immersive and spatial tools, including virtual reality, augmented "
    "reality, and real-time 3D, are becoming part of the work expected of web developers, digital "
    "designers, and multimedia artists. I use those tools as production aids under an art direction "
    "I still control. Accessibility, visual hierarchy, and responsive layout stay the theory "
    "underneath the software. The work I want is that mix: visual systems and front-end builds "
    "for small businesses, including Kairos Rejuvenation, which I operate with my wife, "
    "Dr. Kristina Torrence, plus my own film and stills. I do not diagnose or prescribe. "
    "Clinical care stays with her."
)


def dims(url: str) -> tuple[int, int]:
    path = ROOT / url.split("?", 1)[0].lstrip("/")
    with Image.open(path) as image:
        return image.size


def bust(url: str) -> str:
    if not url or url.startswith(("http://", "https://", "data:")) or "?" in url:
        return url
    return f"{url}?v={ASSET}"


def shot_frames(piece: dict) -> list[tuple[str, str, str]]:
    frames = list(piece.get("frames") or [])
    for url, alt, caption in piece.get("shots") or []:
        if (ROOT / url.lstrip("/")).exists():
            frames.append((url, alt, caption))
    return frames


def head(title: str, description: str, path: str, image: str, og_type: str = "website") -> str:
    canonical = SITE + path
    image_url = image if image.startswith("http") else SITE + bust(image)
    return f"""<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>{e(title)}</title>
    <meta name="description" content="{e(description)}" />
    <meta name="theme-color" content="#e6e6e9" />
    <link rel="canonical" href="{e(canonical)}" />
    <link rel="icon" href="/public/favicon.svg" type="image/svg+xml" />
    <meta property="og:title" content="{e(title)}" />
    <meta property="og:description" content="{e(description)}" />
    <meta property="og:type" content="{e(og_type)}" />
    <meta property="og:url" content="{e(canonical)}" />
    <meta property="og:image" content="{e(image_url)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="{e(title)}" />
    <meta name="twitter:description" content="{e(description)}" />
    <meta name="twitter:image" content="{e(image_url)}" />
    <script>
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {{
        document.documentElement.classList.add("reduce");
      }} else {{
        document.documentElement.classList.add("motion");
      }}
    </script>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@500;700&display=swap" rel="stylesheet" />
    <link rel="stylesheet" href="/styles.css?v={SHELL}" />
  </head>"""


def chrome(current: str) -> str:
    def item(href: str, label: str, key: str) -> str:
        current_attr = ' aria-current="page"' if current == key else ""
        return f'<a href="{href}"{current_attr}>{label}</a>'

    return f"""    <a class="skip" href="#content">Skip to content</a>
    <header class="nav">
      <a class="mark" href="/" aria-label="Aaron Torrence"><span class="mark-full">Aaron Torrence</span><span class="mark-short">Aaron</span></a>
      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="nav-links">Menu</button>
      <nav id="nav-links" class="nav-links" aria-label="Primary">
        {item("/work/", "Work", "work")}{item("/work/kairos-films/", "Films", "films")}{item("/about/", "About", "about")}{item("/contact/", "Contact", "contact")}
      </nav>
      <a class="nav-cta" href="/contact/">Get in touch</a>
    </header>
    <div class="page-veil" aria-hidden="true"></div>"""


def foot() -> str:
    return f"""    <footer class="footer">
      <p>© <span id="year">2026</span> Aaron Torrence · Hagerstown, Maryland</p>
      <nav aria-label="Footer">
        <a href="/work/">Work</a>
        <a href="/work/kairos-films/">Films</a>
        <a href="/about/">About</a>
        <a href="/contact/">Contact</a>
        <a href="/record/">Record</a>
      </nav>
    </footer>
  <script src="/studio.js?v={SHELL}"></script>
  <script src="https://cdn.jsdelivr.net/npm/@barba/core@2.10.3/dist/barba.umd.js"></script>
  <script src="/script.js?v={SHELL}"></script>
  </body>
</html>
"""


def img_tag(url: str, alt: str) -> str:
    width, height = dims(url)
    return f'<img src="{e(bust(url))}" alt="{e(alt)}" width="{width}" height="{height}" />'


def facts(piece: dict) -> str:
    rows = [
        ("Number", f"{piece['n']:02d} of 10"),
        ("Title", piece["title"]),
        ("Year", piece["year"]),
        ("Class", piece["klass"]),
        ("Collaboration", piece["collab"]),
        ("Contribution", piece["contribution"]),
        ("Media", piece["media"]),
    ]
    body = "\n".join(
        f'            <div><dt>{e(label)}</dt><dd>{e(value)}</dd></div>' for label, value in rows
    )
    return f"""        <h2>Record</h2>
        <dl class="facts">
{body}
        </dl>"""


def frames_html(frames: list[tuple[str, str, str]], row: str = "") -> str:
    if not frames:
        return ""
    cards = []
    for url, alt, caption in frames:
        cards.append(
            f"""          <figure class="frame">
            {img_tag(url, alt)}
            <figcaption>{e(caption)}</figcaption>
          </figure>"""
        )
    klass = "frame-row rack" if row == "rack" else "frame-row"
    return f'        <div class="{klass}">\n' + "\n".join(cards) + "\n        </div>"


def contents_html(films_link: bool = True) -> str:
    items = []
    for piece in PIECES:
        items.append(
            f'            <li><a href="/work/{piece["slug"]}/"><span>{piece["n"]:02d}</span> {e(piece["title"])}</a></li>'
        )
    films = ""
    if films_link:
        films = '\n          <p><a href="/work/kairos-films/">Five client films</a></p>'
    return f"""        <nav class="contents" aria-label="All the work">
          <ol>
{chr(10).join(items)}
          </ol>{films}
        </nav>"""


def film_contents_html() -> str:
    items = []
    for film in FILMS:
        items.append(
            f'            <li><a href="#{e(film["slug"])}"><span>{e(film["runtime"])}</span> {e(film["title"])}</a></li>'
        )
    return f"""        <nav class="contents" aria-label="The five films">
          <ol>
{chr(10).join(items)}
          </ol>
        </nav>"""


def study_html(piece: dict) -> str:
    study = piece.get("study")
    if not study:
        return ""
    return f"""        <figure class="study">
          <video controls playsinline preload="metadata" poster="{e(bust(study["poster"]))}" width="{study["width"]}" height="{study["height"]}" aria-label="{e(study["label"])}">
            <source src="{e(bust(study["file"]))}" type="video/mp4" />
          </video>
          <figcaption>{e(study["caption"])}</figcaption>
        </figure>"""


def hero_html(piece: dict) -> str:
    pair = piece.get("pair") or []
    if pair:
        figures = []
        for url, alt, caption in pair:
            figures.append(
                f"""          <figure>
            {img_tag(url, alt)}
            <figcaption>{e(caption)}</figcaption>
          </figure>"""
            )
        return '        <div class="pair">\n' + "\n".join(figures) + "\n        </div>"
    hero_class = "story-hero " + piece["hero"] if piece["hero"] else "story-hero"
    if piece.get("video"):
        return f"""        <figure class="{hero_class}">
          <video controls playsinline preload="metadata" poster="{e(bust(piece["image"]))}" width="{piece["video_width"]}" height="{piece["video_height"]}" aria-label="{e(piece["title"])}">
            <source src="{e(bust(piece["video"]))}" type="video/mp4" />
          </video>
        </figure>"""
    return f"""        <figure class="{hero_class}">
          {img_tag(piece["image"], piece["alt"])}
        </figure>"""


def actions_html(actions: list[tuple[str, str, bool]]) -> str:
    if not actions:
        return ""
    parts = []
    for index, (href, label, download) in enumerate(actions):
        external = href.startswith("http")
        extra = " data-barba-prevent"
        if download:
            extra += " download"
        if external:
            extra += ' target="_blank" rel="noopener noreferrer"'
        klass = "button" if index == 0 else "story-link"
        parts.append(f'<a class="{klass}" href="{e(href)}"{extra}>{e(label)}</a>')
    return '        <p class="story-actions">\n          ' + "\n          ".join(parts) + "\n        </p>"


def write(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")
    print(path.relative_to(ROOT))


def render_piece(index: int, piece: dict) -> None:
    prev_piece = PIECES[index - 1] if index else None
    next_piece = PIECES[index + 1] if index + 1 < len(PIECES) else None
    nav_bits = ['          <a class="back" href="/work/">All work</a>']
    if prev_piece:
        nav_bits.insert(0, f'<a class="back" href="/work/{prev_piece["slug"]}/">Previous · {e(prev_piece["title"])}</a>')
    if next_piece:
        nav_bits.append(f'<a class="story-link" href="/work/{next_piece["slug"]}/">Next · {e(next_piece["title"])}</a>')
    number = f"{piece['n']:02d}"
    description = piece["blurb"]
    title = f"{piece['title']} — Aaron Torrence"
    body = f"""{head(title, description, f"/work/{piece['slug']}/", piece["image"])}
  <body>
{chrome("work")}
    <div data-barba="wrapper">
      <div data-barba="container" data-barba-namespace="story">
        <main id="content" class="story" tabindex="-1">
        <p><a class="back" href="/work/">← Work</a></p>
        <p class="meta">{number} · {e(piece["tags"][0])} · {e(piece["year"])}</p>
        <h1>{e(piece["title"])}</h1>
        <p class="dek">{e(piece["blurb"])}</p>
{hero_html(piece)}
{facts(piece)}
        <h2>Synopsis</h2>
        <p class="synopsis">{e(piece["synopsis"])}</p>
{frames_html(shot_frames(piece), piece.get("frame_row", ""))}
{study_html(piece)}
{actions_html(piece["actions"])}
        <nav class="story-nav" aria-label="More work">
          {"          ".join(nav_bits)}
        </nav>
{contents_html()}
        </main>
      </div>
    </div>
{foot()}"""
    write(ROOT / "work" / piece["slug"] / "index.html", body)


def card(piece: dict, reveal: bool) -> str:
    number = f"{piece['n']:02d}"
    plate = f' class="plate {piece["plate"]}"' if piece["plate"] else ' class="plate"'
    reveal_class = "piece reveal" if reveal else "piece"
    tags = "\n".join(f"            <li>{e(tag)}</li>" for tag in piece["tags"])
    return f"""          <article class="{reveal_class}" data-lane="{e(piece["lane"])}">
            <a{plate} href="/work/{piece["slug"]}/">
              {img_tag(piece["image"], piece["alt"])}
            </a>
            <p class="meta">{number} · {e(piece["tags"][0])} · {e(piece["year"])}</p>
            <h3><a href="/work/{piece["slug"]}/">{e(piece["title"])}</a></h3>
            <p>{e(piece["blurb"])}</p>
            <ul class="tags">
{tags}
            </ul>
            <a class="story-link" href="/work/{piece["slug"]}/">Read the synopsis</a>
          </article>"""


def film_card(film: dict) -> str:
    return f"""            <a class="film-card" href="/work/kairos-films/#{e(film["slug"])}">
              {img_tag(film["poster"], film["alt"])}
              <p class="meta">{e(film["runtime"])} · {e(film["year"])}</p>
              <h3>{e(film["title"])}</h3>
            </a>"""


def films_section() -> str:
    cards = "\n".join(film_card(film) for film in FILMS)
    return f"""          <section class="chapter" id="client-films">
            <div class="chapter-head">
              <p class="eyebrow">Client work · beside the ten</p>
              <h2>Films for Kairos Rejuvenation.</h2>
              <p>Five films Aaron made for the clinic. They are not numbered with the ten pieces. Dr. Kristina Torrence is Medical Director. Aaron does not diagnose or prescribe.</p>
            </div>
            <div class="film-grid">
{cards}
            </div>
            <p class="story-actions"><a class="story-link" href="/work/kairos-films/">Play the films</a></p>
          </section>"""


def render_work_index() -> None:
    cards = "\n\n".join(card(piece, reveal=False) for piece in PIECES)
    description = "Ten numbered pieces by Aaron Torrence, with year, medium, contribution, and a synopsis on each page. Client films for Kairos sit below the ten."
    body = f"""{head("Work — Aaron Torrence", description, "/work/", "/public/og.jpg")}
  <body>
{chrome("work")}
    <div data-barba="wrapper">
      <div data-barba="container" data-barba-namespace="work">
        <main id="content" tabindex="-1">
          <header class="page-hero">
            <p class="eyebrow">Project 5 · Ten pieces</p>
            <h1>The record.</h1>
            <p class="lede">Ten pieces, in order. Open a title, or scroll for the pictures. The clinic films are at the bottom of this page.</p>
{contents_html()}
          </header>
          <section class="chapter">
            <div class="filters" role="group" aria-label="Filter by medium">
              <button type="button" data-filter="all" aria-pressed="true">All</button>
              <button type="button" data-filter="still" aria-pressed="false">Stills</button>
              <button type="button" data-filter="storyboard" aria-pressed="false">Storyboards</button>
              <button type="button" data-filter="web" aria-pressed="false">Web</button>
              <button type="button" data-filter="design" aria-pressed="false">Design</button>
              <button type="button" data-filter="game" aria-pressed="false">Game</button>
              <button type="button" data-filter="identity" aria-pressed="false">Identity</button>
              <button type="button" data-filter="process" aria-pressed="false">Process</button>
            </div>
{cards}
          </section>
{films_section()}
        </main>
      </div>
    </div>
{foot()}"""
    write(ROOT / "work" / "index.html", body)


def render_films() -> None:
    players = []
    for film in FILMS:
        players.append(
            f"""        <article class="film" id="{e(film["slug"])}">
          <p class="meta">{e(film["runtime"])} · {e(film["year"])} · {film["width"]}×{film["height"]}</p>
          <h2>{e(film["title"])}</h2>
          <p>{e(film["note"])}</p>
          <video controls playsinline preload="metadata" poster="{e(film["poster"])}" width="{film["width"]}" height="{film["height"]}" aria-label="{e(film["title"])}">
            <source src="{e(film["file"])}" type="video/mp4" />
          </video>
        </article>"""
        )
    description = "Five films Aaron Torrence made for Kairos Rejuvenation. Client work, separate from the ten numbered pieces."
    body = f"""{head("Films for Kairos Rejuvenation — Aaron Torrence", description, "/work/kairos-films/", FILMS[0]["poster"])}
  <body>
{chrome("films")}
    <div data-barba="wrapper">
      <div data-barba="container" data-barba-namespace="story">
        <main id="content" class="story" tabindex="-1">
        <p><a class="back" href="/work/#client-films">← Work</a></p>
        <p class="meta">Client work · 2024–2025</p>
        <h1>Films for Kairos Rejuvenation</h1>
        <p class="dek">Five films Aaron made for the Hagerstown clinic. They sit beside the ten numbered pieces. Pick a title to play it.</p>
{film_contents_html()}
        <h2>Record</h2>
        <dl class="facts">
            <div><dt>Client</dt><dd>Kairos Rejuvenation</dd></div>
            <div><dt>Year</dt><dd>2024–2025, from the dates on the files</dd></div>
            <div><dt>Class</dt><dd>None. This is client work, not a class exercise.</dd></div>
            <div><dt>Collaboration</dt><dd>Client work for Kairos Rejuvenation</dd></div>
            <div><dt>Contribution</dt><dd>Aaron Torrence produced these films for the clinic. The files do not list a separate crew. Dr. Kristina Torrence is Medical Director and co-owner. Aaron does not diagnose or prescribe.</dd></div>
            <div><dt>Media</dt><dd>MP4, H.264 video with AAC audio. Four films run under a minute. A Hero's Journey to Peak Health is cut to 5 minutes 57 seconds. The full film runs 8 minutes 25 seconds.</dd></div>
        </dl>
        <h2>The films</h2>
        <p class="synopsis">These are promotional films for the clinic. The titles are the titles on the files. Pictures include the lobby, treatment rooms, and ordinary life outdoors. Nothing here is a diagnosis, and Aaron does not prescribe. Press play on a film. Nothing starts on its own.</p>
{chr(10).join(players)}
        <p class="story-actions"><a class="story-link" href="/work/kairos/">Kairos website</a></p>
{contents_html(films_link=False)}
        </main>
      </div>
    </div>
{foot()}"""
    write(ROOT / "work" / "kairos-films" / "index.html", body)


def render_about() -> None:
    description = "Aaron Torrence is a filmmaker, photographer, and builder in Maryland. Career goals, path, and contact."
    body = f"""{head("About — Aaron Torrence", description, "/about/", "/public/stills/aaron-portrait-grade.jpg")}
  <body>
{chrome("about")}
    <div data-barba="wrapper">
      <div data-barba="container" data-barba-namespace="about">
        <main id="content" tabindex="-1">
          <header class="page-hero">
            <p class="eyebrow">About</p>
            <h1>The person.</h1>
            <p class="lede">Maryland. Married, with two kids. Film, stills, storyboards, and the companies those skills made possible.</p>
          </header>
          <section class="chapter" id="person">
            <div class="about-grid reveal">
              {img_tag("/public/stills/aaron-portrait-grade.jpg", "Aaron Torrence, in a cap and plaid shirt, beside a floor lamp")}
              <div>
                <p class="eyebrow">Person</p>
                <h2>Aaron Torrence</h2>
                <p>Aaron Torrence is a filmmaker, photographer, and builder. This site is his studio. He is not a prescribing clinician.</p>
                <p>He is married, with two kids, and lives in Maryland. Kairos Rejuvenation, in Hagerstown, is the clinic he operates with his wife, Dr. Kristina Torrence, who is the Medical Director.</p>
                <dl class="facts">
                  <div><dt>Name</dt><dd>Aaron Torrence</dd></div>
                  <div><dt>Based</dt><dd>Hagerstown, Maryland</dd></div>
                  <div><dt>Phone</dt><dd><a href="tel:+19514884008">(951) 488-4008</a></dd></div>
                  <div><dt>Email</dt><dd><a href="mailto:aarontorrence83@icloud.com">aarontorrence83@icloud.com</a></dd></div>
                </dl>
              </div>
            </div>
          </section>
          <section class="chapter" id="path">
            <div class="chapter-head reveal">
              <p class="eyebrow">Path</p>
              <h2>Before the short films.</h2>
            </div>
            <p>He formerly worked at BET, Black Entertainment Television, before joining the military and serving in Army Special Operations. He later worked for several government agencies, then returned to short films and digital media. The resume is the longer record of that work.</p>
            <p class="story-actions">
              <a class="button" href="/public/files/aaron-torrence-resume.pdf" download data-barba-prevent>Download the resume</a>
              <a class="story-link" href="/public/files/aaron-torrence-resume.pdf" data-barba-prevent>Open the PDF</a>
            </p>
          </section>
          <section class="chapter" id="goals">
            <div class="chapter-head reveal">
              <p class="eyebrow">Career goals</p>
              <h2>The pipeline, kept human.</h2>
            </div>
            <p class="synopsis">{e(GOALS)}</p>
          </section>
        </main>
      </div>
    </div>
{foot()}"""
    write(ROOT / "about" / "index.html", body)


def render_contact() -> None:
    description = "Aaron Torrence, Hagerstown, Maryland. Phone (951) 488-4008. aarontorrence83@icloud.com."
    body = f"""{head("Contact — Aaron Torrence", description, "/contact/", "/public/og.jpg")}
  <body>
{chrome("contact")}
    <div data-barba="wrapper">
      <div data-barba="container" data-barba-namespace="contact">
        <main id="content" tabindex="-1">
          <header class="page-hero contact-title">
            <p class="eyebrow">Contact</p>
            <h1>Aaron Torrence</h1>
            <p class="lede">Filmmaker, photographer, and builder. This is the full contact record.</p>
          </header>
          <section class="chapter contact">
            <dl class="contact-list">
              <div><dt>Name</dt><dd>Aaron Torrence</dd></div>
              <div><dt>Practice</dt><dd>Filmmaker, photographer, and builder</dd></div>
              <div><dt>Location</dt><dd>Hagerstown, Maryland</dd></div>
              <div><dt>Phone</dt><dd><a href="tel:+19514884008">(951) 488-4008</a></dd></div>
              <div><dt>Email</dt><dd><a href="mailto:aarontorrence83@icloud.com">aarontorrence83@icloud.com</a></dd></div>
              <div><dt>Resume</dt><dd><a href="/public/files/aaron-torrence-resume.pdf" data-barba-prevent>Download the PDF</a></dd></div>
            </dl>
            <p class="quiet">LinkedIn is named on the resume. That PDF does not include a profile address, so none is added here.</p>
            <p class="story-actions">
              <a class="button" href="mailto:aarontorrence83@icloud.com">Email Aaron</a>
              <a class="story-link" href="/work/">See the work</a>
            </p>
            <aside class="footnote">
              <p>Kairos Rejuvenation is a separate venture, co-owned with Dr. Kristina Torrence, Medical Director. Clinic bookings are not the path on this page. Aaron does not diagnose or prescribe.</p>
              <p>
                <a href="https://www.kairosrejuvenation.com" target="_blank" rel="noopener noreferrer">kairosrejuvenation.com</a>
                · 12916 Conamar Dr, Suite 105, Hagerstown, MD 21742 · 301.798.6025
              </p>
            </aside>
            <div class="horizon" aria-hidden="true"></div>
          </section>
        </main>
      </div>
    </div>
{foot()}"""
    write(ROOT / "contact" / "index.html", body)


def render_record() -> None:
    articles = []
    for piece in PIECES:
        articles.append(
            f"""          <article id="piece-{piece["n"]:02d}">
            <p class="meta">{piece["n"]:02d} · {e(piece["year"])} · {e(piece["collab"])}</p>
            <h2><a href="/work/{piece["slug"]}/">{e(piece["title"])}</a></h2>
            <dl class="facts">
              <div><dt>Class</dt><dd>{e(piece["klass"])}</dd></div>
              <div><dt>Media</dt><dd>{e(piece["media"])}</dd></div>
              <div><dt>Contribution</dt><dd>{e(piece["contribution"])}</dd></div>
            </dl>
            <p class="synopsis">{e(piece["synopsis"])}</p>
          </article>"""
        )
    description = "Numbered synopses for all ten pieces in Aaron Torrence’s Project 5 portfolio."
    body = f"""{head("Record — Aaron Torrence", description, "/record/", "/public/og.jpg")}
  <body>
{chrome("")}
    <div data-barba="wrapper">
      <div data-barba="container" data-barba-namespace="record">
        <main id="content" class="story" tabindex="-1">
          <header class="page-hero">
            <p class="eyebrow">Project 5</p>
            <h1>Ten synopses.</h1>
            <p class="lede">The same text as the project pages, on one page for reading or printing. Career goals are on About. Full contact is on Contact.</p>
          </header>
          <section class="chapter record-list">
{chr(10).join(articles)}
          </section>
        </main>
      </div>
    </div>
{foot()}"""
    write(ROOT / "record" / "index.html", body)


def render_home() -> None:
    lead = next(piece for piece in PIECES if piece["slug"] == "the-studio")
    rest = [piece for piece in PIECES if piece["slug"] != "the-studio"]
    cards = "\n".join(card(piece, reveal=True) for piece in rest)
    films = "\n".join(film_card(film) for film in FILMS)
    phrases = [
        "Filmmaker",
        "Photographer",
        "Builder",
        "Hagerstown",
        "Ten pieces",
        "Five client films",
        "Light",
        "Story",
        "Systems",
        "WDDE 495",
        "WDDE 320",
        "CMST 315",
        "Unity",
        "Illustrator",
        "Canva",
        "Kairos Rejuvenation",
    ]
    phrase_html = "\n".join(f"            <li>{e(phrase)}</li>" for phrase in phrases)
    bento = [
        ("01", "Light", "Exposure is a decision. Whether a frame or a floor, the work starts by choosing what is seen."),
        ("02", "Story", "People remember a cut, a still, a room that felt considered. The rest is logistics."),
        ("03", "Systems", "Cameras, crews, clinics, calendars — the work is to make the standard possible every day."),
        ("04", "Film and stills", "A studio of one, focused on film, stills, storyboards, and the companies those skills made possible."),
        ("05", "Sites and print", "Visual systems and front-end builds for small businesses, including Kairos Rejuvenation."),
        ("06", "Kairos Rejuvenation", "Aaron designed and built the public website. Dr. Kristina Torrence is Medical Director. Aaron does not diagnose or prescribe."),
    ]
    bento_parts = []
    for index, (num, title, copy) in enumerate(bento):
        if index < 3:
            bento_parts.append(
                f"""            <article class="bento-card glass principle narrative" data-narrative="1">
              <div class="principle-copy">
                <span>{num}</span>
                <h3>{e(title)}</h3>
                <p>{e(copy)}</p>
              </div>
            </article>"""
            )
        else:
            bento_parts.append(
                f"""            <article class="bento-card glass reveal">
              <span>{num}</span>
              <h3>{e(title)}</h3>
              <p>{e(copy)}</p>
            </article>"""
            )
    bento_html = "\n".join(bento_parts)
    description = "Aaron Torrence. Light, story, and the systems that carry them. A studio of one for film, stills, storyboards, and the companies those skills made possible."
    document = head(
        "Aaron Torrence — Filmmaker. Photographer. Builder.",
        description,
        "/",
        "/public/og.jpg",
        "profile",
    )
    document = document.replace(
        "  </head>",
        """    <script type="application/ld+json">
      {
        "@context": "https://schema.org",
        "@type": "Person",
        "name": "Aaron Torrence",
        "jobTitle": "Filmmaker, photographer, and builder",
        "image": "https://aaron-torrence.pages.dev/public/stills/aaron-portrait-grade.jpg",
        "url": "https://aaron-torrence.pages.dev/",
        "homeLocation": { "@type": "Place", "name": "Maryland" }
      }
    </script>
  </head>""",
        1,
    )
    body = f"""{document}
  <body>
{chrome("")}
    <div data-barba="wrapper">
      <div data-barba="container" data-barba-namespace="home">
        <main id="content" tabindex="-1">
          <section class="hero" id="top">
            <p class="eyebrow narrative" data-narrative="1">Hagerstown, Maryland</p>
            <h1 class="display narrative" data-narrative="1"><span class="mask"><span class="mask-line">Aaron Torrence</span></span></h1>
            <p class="statement narrative" data-narrative="1"><span class="mask"><span class="mask-line">Light, story, and the systems that carry them.</span></span></p>
            <p class="lede narrative" data-narrative="1">A studio of one, focused on film, stills, storyboards, and the companies those skills made possible.</p>
            <p class="hero-actions narrative" data-narrative="1">
              <a class="button" href="/contact/">Let’s talk</a>
              <a class="button-glass" href="#work">See the work</a>
            </p>
            <ul class="chips narrative" data-narrative="1" aria-label="Find the work">
              <li><a href="/work/">All work</a></li>
              <li><a href="/work/kairos-films/">Films</a></li>
              <li><a href="/work/?lane=still">Stills</a></li>
              <li><a href="/work/?lane=storyboard">Storyboards</a></li>
              <li><a href="/work/?lane=web">Web</a></li>
              <li><a href="/work/?lane=design">Design</a></li>
              <li><a href="/work/?lane=game">Game</a></li>
            </ul>
            <a class="dive narrative" data-narrative="1" href="#work">Scroll down and dive in</a>
          </section>
          <div class="marquee" aria-hidden="true">
            <div class="marquee-track">
              <ul>
{phrase_html}
              </ul>
              <ul>
{phrase_html}
              </ul>
            </div>
          </div>
          <section class="chapter" id="capabilities">
            <div class="chapter-head narrative" data-narrative="1">
              <p class="eyebrow">About</p>
              <h2>The person.</h2>
            </div>
            <div class="about-grid">
              <figure class="portrait-reveal narrative" data-narrative="1">
                {img_tag("/public/stills/aaron-portrait-grade.jpg", "Aaron Torrence, in a cap and plaid shirt, beside a floor lamp")}
              </figure>
              <div class="about-copy">
                <p class="narrative bio-line" data-narrative="1">Aaron Torrence is a filmmaker, photographer, and builder. This page is his studio: film, stills, storyboards, and the companies those skills made possible.</p>
                <p class="narrative bio-line" data-narrative="1">He is married, with two kids, and lives in Maryland. He formerly worked at BET, Black Entertainment Television, served in Army Special Operations, worked for several government agencies, and returned to short films and digital media.</p>
                <p class="story-actions narrative bio-line" data-narrative="1">
                  <a class="story-link" href="/about/">Full about</a>
                  <a class="story-link" href="/public/files/aaron-torrence-resume.pdf" data-barba-prevent>Resume</a>
                </p>
              </div>
            </div>
            <div class="bento">
{bento_html}
            </div>
          </section>
          <section class="chapter" id="work">
            <div class="chapter-head reveal">
              <p class="eyebrow">Selected work</p>
              <h2>Told one piece at a time.</h2>
              <p class="section-lede">Ten pieces, plus five films for the clinic. The picture beside this is a start. Every title is in the list.</p>
            </div>
{card(lead, reveal=True)}
{contents_html()}
{cards}
            <div class="film-strip">
{films}
            </div>
            <p class="more-work"><a class="story-link" href="/work/">All ten pieces</a><a class="story-link" href="/work/kairos-films/">Client films</a></p>
          </section>
          <section class="chapter" id="approach">
            <div class="chapter-head narrative" data-narrative="1">
              <p class="eyebrow">Approach</p>
              <h2>Light, then story, then the system.</h2>
            </div>
            <ol class="approach">
              <li class="narrative" data-narrative="1">
                <span>01</span>
                <h3>Light</h3>
                <p>Exposure is a decision. Whether a frame or a floor, the work starts by choosing what is seen.</p>
              </li>
              <li class="narrative" data-narrative="1">
                <span>02</span>
                <h3>Story</h3>
                <p>People remember a cut, a still, a room that felt considered. The rest is logistics.</p>
              </li>
              <li class="narrative" data-narrative="1">
                <span>03</span>
                <h3>Systems</h3>
                <p>Cameras, crews, clinics, calendars — the work is to make the standard possible every day.</p>
              </li>
            </ol>
          </section>
          <section class="chapter" id="contact">
            <div class="contact-panel reveal">
              <p class="eyebrow">Contact</p>
              <h2>It starts with a conversation.</h2>
              <p class="section-lede">A cut, a still, a company, or a question. Start with Aaron.</p>
              <p><a href="mailto:aarontorrence83@icloud.com">aarontorrence83@icloud.com</a> · Hagerstown, Maryland · <a href="tel:+19514884008">(951) 488-4008</a></p>
              <p><a class="button" href="/contact/">Full contact</a></p>
            </div>
          </section>
        </main>
      </div>
    </div>
{foot()}"""
    write(ROOT / "index.html", body)


def patch_home() -> None:
    path = ROOT / "index.html"
    text = path.read_text(encoding="utf-8")
    old_chips = """          <ul class="chips" aria-label="Categories">
            <li><a href="/work/?lane=film">Film</a></li>
            <li><a href="/work/?lane=still">Stills</a></li>
            <li><a href="/work/?lane=storyboard">Storyboards</a></li>
            <li><a href="/work/?lane=web">Web</a></li>
          </ul>"""
    new_chips = """          <ul class="chips" aria-label="Find the work">
            <li><a href="/work/">All work</a></li>
            <li><a href="/work/kairos-films/">Films</a></li>
            <li><a href="/work/?lane=still">Stills</a></li>
            <li><a href="/work/?lane=storyboard">Storyboards</a></li>
            <li><a href="/work/?lane=web">Web</a></li>
            <li><a href="/work/?lane=design">Design</a></li>
            <li><a href="/work/?lane=game">Game</a></li>
          </ul>"""
    current_chips = """          <ul class="chips" aria-label="Categories">
            <li><a href="/work/?lane=still">Stills</a></li>
            <li><a href="/work/?lane=storyboard">Storyboards</a></li>
            <li><a href="/work/?lane=web">Web</a></li>
            <li><a href="/work/?lane=design">Design</a></li>
            <li><a href="/work/?lane=game">Game</a></li>
          </ul>"""
    mid_chips = """          <ul class="chips" aria-label="Categories">
            <li><a href="/work/?lane=still">Stills</a></li>
            <li><a href="/work/?lane=storyboard">Storyboards</a></li>
            <li><a href="/work/?lane=web">Web</a></li>
            <li><a href="/work/?lane=design">Design</a></li>
          </ul>"""
    if old_chips in text:
        text = text.replace(old_chips, new_chips, 1)
    elif mid_chips in text:
        text = text.replace(mid_chips, new_chips, 1)
    elif current_chips in text:
        text = text.replace(current_chips, new_chips, 1)
    elif new_chips not in text:
        raise SystemExit("home chips block not found")
    text = text.replace(
        "Draft chapters are marked for review. Nothing here is a credit Aaron has not supplied.",
        "Four of the ten pieces. Each one is numbered, with the year, the medium, and the contribution, on its own page.",
        1,
    )
    text = text.replace(
        "Four of the ten pieces. Each one is numbered, with the year, the medium, and the contribution, on its own page.",
        "The studio, the Unity game, the clinic rack cards, and the short film. The other six pieces are on Work.",
        1,
    )
    text = text.replace(
        "The studio, the Unity game, the clinic rack cards, and the short film. The other six pieces are on Work.",
        "Ten pieces, plus five films for the clinic. The picture beside this is a start. Every title is in the list.",
        1,
    )
    start = text.find('          <article class="piece')
    end = text.find('            <p class="more-work">')
    if start < 0 or end < 0:
        raise SystemExit("home piece block not found")
    selected = [piece for piece in PIECES if piece["n"] in (5, 8, 9, 10)]
    first, rest = selected[0], selected[1:]
    block = (
        card(first, reveal=True)
        + "\n"
        + contents_html()
        + "\n\n"
        + "\n\n".join(card(piece, reveal=True) for piece in rest)
        + "\n"
    )
    text = text[:start] + block + text[end:]
    text = text.replace(
        '<p class="more-work"><a class="story-link" href="/work/">All work</a></p>',
        '<p class="more-work"><a class="story-link" href="/work/">All ten pieces</a></p>',
        1,
    )
    old_more = '<p class="more-work"><a class="story-link" href="/work/">All ten pieces</a></p>'
    new_more = '<p class="more-work"><a class="story-link" href="/work/">All ten pieces</a><a class="story-link" href="/work/kairos-films/">Client films</a></p>'
    if old_more in text:
        text = text.replace(old_more, new_more, 1)
    elif "kairos-films" not in text:
        raise SystemExit("home more-work block not found")
    old_nav = '<a href="/work/">Work</a><a href="/about/">About</a><a href="/contact/">Contact</a>'
    new_nav = '<a href="/work/">Work</a><a href="/work/kairos-films/">Films</a><a href="/about/">About</a><a href="/contact/">Contact</a>'
    if old_nav in text:
        text = text.replace(old_nav, new_nav, 1)
    elif "/work/kairos-films/" not in text:
        raise SystemExit("home nav block not found")
    old_contact = """              <p class="section-lede">A cut, a still, a company, or a question. Start with Aaron.</p>
              <p><a class="button" href="/contact/">Let’s talk</a></p>"""
    new_contact = """              <p class="section-lede">A cut, a still, a company, or a question. Start with Aaron.</p>
              <p><a href="mailto:aarontorrence83@icloud.com">aarontorrence83@icloud.com</a> · Hagerstown, Maryland · <a href="tel:+19514884008">(951) 488-4008</a></p>
              <p><a class="button" href="/contact/">Full contact</a></p>"""
    if old_contact in text:
        text = text.replace(old_contact, new_contact, 1)
    elif "Full contact" not in text:
        raise SystemExit("home contact block not found")
    # Footer on the home page is hand-written. Match the other pages.
    text = text.replace(
        "<p>© <span id=\"year\">2026</span> Aaron Torrence.</p>\n      <nav aria-label=\"Footer\">\n        <a href=\"/work/\">Work</a>\n        <a href=\"/about/\">About</a>\n        <a href=\"/contact/\">Contact</a>\n      </nav>",
        "<p>© <span id=\"year\">2026</span> Aaron Torrence · Hagerstown, Maryland</p>\n      <nav aria-label=\"Footer\">\n        <a href=\"/work/\">Work</a>\n        <a href=\"/work/kairos-films/\">Films</a>\n        <a href=\"/about/\">About</a>\n        <a href=\"/contact/\">Contact</a>\n        <a href=\"/record/\">Record</a>\n      </nav>",
        1,
    )
    old_home_foot = """        <a href="/work/">Work</a>
        <a href="/about/">About</a>
        <a href="/contact/">Contact</a>
        <a href="/record/">Record</a>"""
    new_home_foot = """        <a href="/work/">Work</a>
        <a href="/work/kairos-films/">Films</a>
        <a href="/about/">About</a>
        <a href="/contact/">Contact</a>
        <a href="/record/">Record</a>"""
    if old_home_foot in text:
        text = text.replace(old_home_foot, new_home_foot, 1)
    if "/public/stills/aaron-portrait.jpg" in text and (ROOT / "public/stills/aaron-portrait-grade.jpg").exists():
        text = text.replace("/public/stills/aaron-portrait.jpg", "/public/stills/aaron-portrait-grade.jpg")
    text = re.sub(r'href="/styles\.css(?:\?v=[^"]*)?"', f'href="/styles.css?v={SHELL}"', text)
    text = re.sub(r'src="/script\.js(?:\?v=[^"]*)?"', f'src="/script.js?v={SHELL}"', text)
    path.write_text(text, encoding="utf-8")
    print("index.html")


def report() -> None:
    print("\\nWord counts")
    for piece in PIECES:
        count = words(piece["synopsis"])
        flag = "" if 90 <= count <= 120 else "  <-- adjust"
        print(f"  {piece['n']:02d} {count:3d}  {piece['title']}{flag}")
    print(f"  goals {words(GOALS)}")
    urls = []
    for piece in PIECES:
        urls.append(piece["image"])
        for frame in shot_frames(piece):
            urls.append(frame[0])
        for item in piece.get("pair") or []:
            urls.append(item[0])
        study = piece.get("study")
        if study:
            urls.append(study["poster"])
    for film in FILMS:
        urls.append(film["poster"])
    short = []
    for url in urls:
        width, height = dims(url)
        if min(width, height) < 400:
            short.append(f"{url} {width}x{height}")
    if short:
        raise SystemExit("short images:\\n" + "\\n".join(short))


def main() -> None:
    os.chdir(ROOT)
    if os.environ.get("MAKE_IMAGES") == "1":
        make_images()
    for index, piece in enumerate(PIECES):
        render_piece(index, piece)
    render_work_index()
    render_films()
    render_about()
    render_contact()
    render_record()
    render_home()
    report()


if __name__ == "__main__":
    main()

