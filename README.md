# ⬡ Hexagonal Mind Map & Tarsia Generator

A standalone desktop utility built for Mrs. Naylor's students and teachers to convert Google Sheets study sets into Quizlet/Anki-ready CSV files and generate printable hexagonal Tarsia review puzzles.

---

## ✨ Features

* **Google Sheets to Colon CSV Converter:** Instantly converts copied spreadsheet columns into clean, colon-delimited (`:`) CSV files ready for Quizlet, Anki, or Tarsia import—automatically stripping internal colons and extra whitespace.
* **Hexagonal Tarsia Puzzle Generator:** Automatically builds symmetrical hexagonal puzzles (from 7 up to 91 tiles) with a single-page Master Answer Key and 4-per-page dashed student cutout sheets. Supports comma, tab, pipe (`|`), and colon (`:`) formats, plus automatic perimeter distractors and native PDF export.

---

## 📥 How to Download & Install

No coding tools or installation wizards required. Grab the latest standalone build directly from GitHub:

1. Go to the **[Releases](https://github.com/jjdfbjjdfb-dev/hexagonal-mind-map-generator/releases)** page on the right-hand sidebar of this repository. *(Update the repo name in the URL if your repository uses a different name)*
2. Under the latest version's **Assets** section, download the file for your computer:
   * **Windows:** Download `HexagonalMindMapGenerator 1.0.0.exe` (or latest version).
   * **macOS:** Download `HexagonalMindMapGenerator-1.0.0.dmg` (or latest version).

### First-Time Launch Instructions

* **On Windows:**
  Double-click the downloaded `.exe` file—it runs immediately as a portable app. If Windows SmartScreen displays *"Windows protected your PC"*, click **More info** → **Run anyway**.
* **On macOS:**
  1. Double-click the downloaded `.dmg` file and drag **HexagonalMindMapGenerator** into your **Applications** folder.
  2. Because this open-source build is not signed with an Apple Developer certificate, macOS may show a warning on first launch. **Control-click (or right-click)** the app in
  **IF DOWNLOAD DOES NOT MAKE DMG OR EXE** 
  1. Press code on repository main page
  2. Download zip
  3. Open file and go to src folder
  4. Double-click the html file
Applications and select **Open** → **Open**. *(You only need to do this once.)*

---

## 🚀 How to Use the App

Use the top navigation bar to switch instantaneously between the two built-in tools in order:

### 1. Sheets to Colon CSV
1. Highlight two columns (Terms & Definitions) in **Google Sheets** and copy them (`Ctrl+C` or `Cmd+C`).
2. Paste them into the **Paste Google Sheets Cells** box on the left.
3. Adjust the cleanup checkboxes if needed (trimming whitespace, skipping blank rows, or removing internal colons so Quizlet/Anki imports don't break).
4. Click **Copy Output** to paste directly into the Tarsia Generator (or another study app), or enter a filename and click **Download .CSV**.

### 2. Hexagonal Tarsia Generator
1. **Set Your Title:** Enter a worksheet title at the top right (appears on both the answer key and student cutout sheets).
2. **Add Study Pairs:** Paste your `Term | Definition` or `Term:Definition` pairs into the left box. You can separate terms and definitions using `:`, `|`, commas, or tabs copied directly from Google Sheets.
3. **Add Distractors (Optional):** Add extra unmatched terms (one per line) in the right box to populate the outer perimeter edges when **Hard** mode is selected. Any extra pairs beyond your grid's seam count will also overflow automatically into perimeter distractors.
4. **Customize & Export:**
   * Choose your **Grid Size** (`7` to `91` hexagons) and **Perimeter Difficulty** (`Hard` or `Standard`).
   * Click **Generate & Shuffle** to randomize tile positions and rotations.
   * Click **Print / Save PDF** to export a ready-to-print Letter-sized PDF containing Page 1 (Master Answer Key) followed by student cutout sheets (4 tiles per page).

---

## 🛠️ Built With

* **Electron** — Cross-platform desktop shell & native PDF rendering
* **Vanilla HTML / CSS / JavaScript** — Zero-framework SVG puzzle engine & TSV parser
* **GitHub Actions** — Automated cloud builds for Windows & macOS
* **AI HELP** - Original scripts for both features were built in C++. After I converted to python and tkinter, gemini converted them to HTML stack. Gemini also formatted this README

---

## 👤 Author & Credits

* **Created by:** James S. ([@jjdfbjjdfb-dev](https://github.com/jjdfbjjdfb-dev))
* **License:** Free for use of Mrs. Naylor's students for term and EOP Study
