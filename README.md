# Question Paper Generator

A static web application that generates question papers with CO (Course Outcome) mapping. Built with HTML, CSS, and JavaScript.

## Features

- **Upload Syllabus** - Support for PDF, DOCX, and TXT files. Parses and displays unit structure when possible.
- **Question Slots** - Configure questions with CO mapping:
  - 5 × 2 marks = 10 (3 CO1, 2 CO2)
  - 1 × 8 marks = 8 (1 CO1)
  - 2 × 16 marks = 32 (1 CO1, 1 CO2)
  - **Total: 50 marks**
- **Validation** - Ensures CO mapping rules are met before processing.
- **Download** - Export as PDF or Word document.

## Usage

1. Open `index.html` in a modern web browser (Chrome, Firefox, Edge).
2. Upload your syllabus (optional - for reference).
3. Fill in each question slot and select CO (CO1 = Unit 1, CO2 = Others).
4. Click **Submit & Process**.
5. Preview the paper and click **Download PDF** or **Download Word**.

## CO Mapping Rules

| Question Type | CO1 (Unit 1) | CO2 (Others) |
|---------------|--------------|--------------|
| 2 marks (5 total) | 3 | 2 |
| 8 marks (1 total) | 1 | 0 |
| 16 marks (2 total) | 1 | 1 |

## Tech Stack

- HTML5, CSS3, Vanilla JavaScript
- html2pdf.js - PDF export
- PDF.js - Parse PDF syllabus
- Mammoth.js - Parse DOCX syllabus

## File Structure

```
question-paper-generator/
├── index.html
├── css/style.css
├── js/
│   ├── app.js
│   ├── syllabus-parser.js
│   ├── validator.js
│   └── export.js
└── README.md
```

## No Backend Required

Runs entirely in the browser. For best compatibility (especially PDF export and file parsing), serve via a local server:

```bash
# Python 3
python -m http.server 8000

# Node.js (npx)
npx serve .
```

Then open `http://localhost:8000` in your browser.
