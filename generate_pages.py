import os

BASE_URL = "https://micro-dieline-tools.kdh8055.workers.dev"

PRESETS = [
    ("cosmetic-serum-box-dieline", "Cosmetic Serum Box Dieline Generator", 40, 40, 110, 12, 12, "Free tuck-end dieline template for 30ml cosmetic serum and dropper bottles."),
    ("perfume-box-dieline", "Perfume Box Dieline Generator", 65, 45, 130, 15, 15, "Printable folding carton dieline for 50ml and 100ml perfume boxes."),
    ("candle-box-dieline", "Candle Jar Box Dieline Generator", 85, 85, 100, 15, 18, "Exact packaging dieline SVG for 8oz and 9oz soy candle jars."),
    ("soap-bar-box-dieline", "Handmade Soap Box Dieline Generator", 90, 32, 65, 12, 12, "Clean tuck-end box dieline for handmade soap bars."),
    ("lipstick-box-dieline", "Lipstick Box Dieline Generator", 24, 24, 85, 10, 10, "Compact folding box dieline for lipstick and lip gloss tubes."),
    ("cream-jar-box-dieline", "Face Cream Jar Box Dieline Generator", 70, 70, 65, 15, 15, "Square tuck-end dieline SVG for skincare cream jars."),
    ("tea-box-dieline", "Tea Box Packaging Dieline Generator", 140, 70, 80, 15, 15, "Retail packaging dieline for loose leaf tea and tea bag boxes."),
    ("coffee-drip-box-dieline", "Drip Coffee Box Dieline Generator", 110, 85, 130, 15, 15, "Custom box dieline for specialty drip coffee packs."),
    ("cookie-gift-box-dieline", "Cookie Gift Box Dieline Generator", 150, 100, 60, 15, 18, "Bakery and cookie gift box folding dieline in mm and inches."),
    ("macaron-box-dieline", "Macaron Box Dieline Generator", 160, 60, 55, 12, 15, "Long tuck-end box dieline for macarons and bakery treats."),
    ("chocolate-bar-box-dieline", "Chocolate Bar Box Dieline Generator", 160, 18, 80, 10, 12, "Slim carton dieline template for artisan chocolate bars."),
    ("essential-oil-box-dieline", "Essential Oil Box Dieline Generator", 32, 32, 82, 10, 10, "Free SVG dieline for 10ml and 15ml essential oil bottles."),
    ("playing-card-box-dieline", "Playing Card Tuck Box Dieline", 66, 20, 92, 10, 14, "Standard poker playing card tuck box dieline template."),
    ("tarot-card-box-dieline", "Tarot Card Tuck Box Dieline", 74, 34, 124, 12, 15, "Printable tuck box dieline for 78-card tarot decks."),
    ("jewelry-gift-box-dieline", "Jewelry Gift Box Dieline Generator", 90, 90, 35, 12, 12, "Flat gift box dieline for necklaces, earrings, and bracelets."),
    ("phone-case-box-dieline", "Phone Case Packaging Dieline", 95, 22, 180, 14, 15, "Retail packaging box dieline for smartphone cases."),
    ("mug-box-dieline", "Coffee Mug Box Dieline Generator", 110, 95, 105, 15, 18, "Sturdy folding box dieline for 11oz ceramic mugs."),
    ("supplements-bottle-box-dieline", "Supplement Bottle Box Dieline", 60, 60, 115, 15, 15, "Carton packaging dieline for vitamin and supplement bottles."),
    ("small-business-gift-box-dieline", "Small Business Gift Box Dieline", 100, 60, 100, 15, 15, "Free online box dieline generator for small business packaging."),
    ("custom-tuck-end-box-svg", "Custom Tuck-End Box SVG Dieline", 80, 50, 120, 15, 15, "Generate custom straight tuck-end carton dielines in SVG format."),
]

os.makedirs("templates", exist_ok=True)
with open("index.html", "r", encoding="utf-8") as f:
    base_html = f.read()

urls = [f"{BASE_URL}/"]

for slug, title, l, w, h, glue, tuck, desc in PRESETS:
    page = base_html
    page = page.replace("<title>Free Tuck-End Box Dieline Generator (SVG &amp; mm/inch)</title>", f"<title>{title} | Free SVG</title>")
    page = page.replace('content="Generate print-ready tuck-end folding carton and gift box dielines in mm or inches. Red cut lines and blue dashed fold lines. Free browser-based SVG download."', f'content="{desc}"')
    page = page.replace("<h1>Free Tuck-End Box Dieline Generator</h1>", f"<h1>{title}</h1>")
    page = page.replace('id="l" type="number" step="any" value="80"', f'id="l" type="number" step="any" value="{l}"')
    page = page.replace('id="w" type="number" step="any" value="50"', f'id="w" type="number" step="any" value="{w}"')
    page = page.replace('id="h" type="number" step="any" value="120"', f'id="h" type="number" step="any" value="{h}"')
    page = page.replace('id="glue" type="number" step="any" value="15"', f'id="glue" type="number" step="any" value="{glue}"')
    page = page.replace('id="tuck" type="number" step="any" value="15"', f'id="tuck" type="number" step="any" value="{tuck}"')

    links_html = '<div style="margin-top:24px;font-size:12px;line-height:1.8;color:#9aa3b2;"><strong>More Free Box Dieline Templates:</strong> '
    links_html += " · ".join([f'<a href="/templates/{s}.html" style="color:#38bdf8;text-decoration:none;">{t.replace("Free ","").replace(" Generator","")}</a>' for s, t, *_ in PRESETS])
    links_html += '</div>'
    page = page.replace("<!-- Future AdSense / Gumroad slot -->", links_html + "\n    <!-- Future AdSense / Gumroad slot -->")

    with open(f"templates/{slug}.html", "w", encoding="utf-8") as out:
        out.write(page)
    urls.append(f"{BASE_URL}/templates/{slug}.html")

sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
for u in urls:
    sitemap += f"  <url><loc>{u}</loc></url>\n"
sitemap += "</urlset>\n"

with open("sitemap.xml", "w", encoding="utf-8") as f:
    f.write(sitemap)
print(f"Generated {len(PRESETS)} dieline SEO pages.")
