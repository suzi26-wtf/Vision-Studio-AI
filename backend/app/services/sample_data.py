from pathlib import Path

from PIL import Image, ImageDraw


def create_sample_images(samples_dir: Path) -> None:
    samples_dir.mkdir(parents=True, exist_ok=True)

    # 1. Autonomous Driving Street (800x600)
    street_path = samples_dir / "autonomous-street.jpg"
    if not street_path.exists():
        img = Image.new("RGB", (800, 600), color=(30, 41, 59))
        draw = ImageDraw.Draw(img)
        # Sky and Road
        draw.rectangle([(0, 0), (800, 320)], fill=(15, 23, 42))  # Deep night sky / buildings
        draw.rectangle([(0, 320), (800, 600)], fill=(51, 65, 85))  # Road surface
        # Road lane markers
        for x in range(50, 800, 100):
            draw.rectangle([(x, 450), (x + 50, 460)], fill=(250, 204, 21))  # Yellow dashed line
        # Car 1 (Cyan SUV)
        draw.rectangle(
            [(120, 360), (320, 490)], fill=(14, 165, 233), outline=(56, 189, 248), width=3
        )
        draw.rectangle([(150, 380), (290, 430)], fill=(2, 132, 199))  # Windows
        draw.ellipse([(150, 480), (190, 520)], fill=(15, 23, 42))  # Wheel 1
        draw.ellipse([(250, 480), (290, 520)], fill=(15, 23, 42))  # Wheel 2
        # Car 2 (Red Sedan)
        draw.rectangle(
            [(420, 370), (600, 480)], fill=(239, 68, 68), outline=(248, 113, 113), width=3
        )
        draw.rectangle([(450, 390), (570, 430)], fill=(185, 28, 28))
        draw.ellipse([(440, 470), (480, 510)], fill=(15, 23, 42))
        draw.ellipse([(540, 470), (580, 510)], fill=(15, 23, 42))
        # Pedestrian
        draw.ellipse([(680, 330), (705, 355)], fill=(253, 186, 116))  # Head
        draw.rectangle([(675, 355), (710, 430)], fill=(168, 85, 247))  # Torso/legs
        # Traffic Light
        draw.rectangle([(60, 140), (90, 220)], fill=(15, 23, 42), outline=(100, 116, 139), width=2)
        draw.ellipse([(67, 148), (83, 164)], fill=(239, 68, 68))  # Red
        draw.ellipse([(67, 172), (83, 188)], fill=(234, 179, 8))  # Amber
        draw.ellipse([(67, 196), (83, 212)], fill=(34, 197, 94))  # Green
        # Street signage
        draw.rectangle(
            [(650, 180), (740, 230)], fill=(30, 64, 175), outline=(255, 255, 255), width=2
        )
        draw.text((660, 195), "MAIN ST", fill=(255, 255, 255))
        img.save(street_path, quality=92)

    # 2. Tech Workspace (800x600)
    workspace_path = samples_dir / "tech-workspace.jpg"
    if not workspace_path.exists():
        img = Image.new("RGB", (800, 600), color=(24, 24, 27))
        draw = ImageDraw.Draw(img)
        # Desk surface
        draw.rectangle([(0, 250), (800, 600)], fill=(39, 39, 42))
        # Monitor
        draw.rectangle([(250, 80), (550, 300)], fill=(9, 9, 11), outline=(82, 82, 91), width=4)
        draw.rectangle([(260, 90), (540, 290)], fill=(16, 185, 129))  # Terminal screen
        draw.rectangle([(385, 300), (415, 350)], fill=(82, 82, 91))  # Stand
        draw.rectangle([(340, 350), (460, 360)], fill=(113, 113, 122))
        # Laptop
        draw.rectangle(
            [(180, 380), (420, 530)], fill=(228, 228, 231), outline=(161, 161, 170), width=2
        )
        draw.rectangle([(200, 400), (400, 470)], fill=(9, 9, 11))  # Laptop Keyboard
        draw.rectangle([(260, 485), (340, 520)], fill=(161, 161, 170))  # Trackpad
        # Coffee Mug
        draw.ellipse([(600, 380), (660, 440)], fill=(234, 88, 12), outline=(251, 146, 60), width=2)
        draw.ellipse([(610, 390), (650, 430)], fill=(124, 45, 18))  # Coffee
        # Smartphone
        draw.rectangle([(680, 430), (740, 540)], fill=(15, 23, 42), outline=(94, 234, 212), width=2)
        draw.rectangle([(685, 440), (735, 530)], fill=(56, 189, 248))  # Phone screen
        img.save(workspace_path, quality=92)

    # 3. Retail Invoice (800x600)
    invoice_path = samples_dir / "retail-invoice.jpg"
    if not invoice_path.exists():
        img = Image.new("RGB", (800, 600), color=(241, 245, 249))
        draw = ImageDraw.Draw(img)
        # Invoice Card
        draw.rectangle(
            [(80, 30), (720, 570)], fill=(255, 255, 255), outline=(203, 213, 225), width=2
        )
        # Header
        draw.text((120, 60), "INVOICE #INV-2026-9041", fill=(15, 23, 42))
        draw.text((120, 90), "Date: 2026-09-09 | Due: 2026-09-24", fill=(100, 116, 139))
        draw.text((120, 120), "Billed To: ACME Enterprise Global Systems", fill=(30, 41, 59))
        # Divider line
        draw.line([(120, 160), (680, 160)], fill=(226, 232, 240), width=2)
        # Table Header
        draw.rectangle([(120, 180), (680, 215)], fill=(248, 250, 252))
        draw.text((130, 190), "Item Description", fill=(71, 85, 105))
        draw.text((380, 190), "Qty", fill=(71, 85, 105))
        draw.text((460, 190), "Unit Price", fill=(71, 85, 105))
        draw.text((580, 190), "Amount", fill=(71, 85, 105))
        # Row 1
        draw.text((130, 230), "NVIDIA RTX Vision Compute Unit", fill=(15, 23, 42))
        draw.text((390, 230), "2", fill=(15, 23, 42))
        draw.text((470, 230), "$1,450.00", fill=(15, 23, 42))
        draw.text((580, 230), "$2,900.00", fill=(15, 23, 42))
        # Row 2
        draw.text((130, 270), "Gemini Multimodal API Gateway Tier 3", fill=(15, 23, 42))
        draw.text((390, 270), "1", fill=(15, 23, 42))
        draw.text((470, 270), "$850.00", fill=(15, 23, 42))
        draw.text((580, 270), "$850.00", fill=(15, 23, 42))
        # Row 3
        draw.text((130, 310), "Edge AI Sensor Node - Industrial IP67", fill=(15, 23, 42))
        draw.text((390, 310), "4", fill=(15, 23, 42))
        draw.text((470, 310), "$320.00", fill=(15, 23, 42))
        draw.text((580, 310), "$1,280.00", fill=(15, 23, 42))
        # Totals
        draw.line([(120, 370), (680, 370)], fill=(203, 213, 225), width=2)
        draw.text((450, 390), "Subtotal:", fill=(100, 116, 139))
        draw.text((580, 390), "$5,030.00", fill=(15, 23, 42))
        draw.text((450, 420), "Sales Tax (8.5%):", fill=(100, 116, 139))
        draw.text((580, 420), "$427.55", fill=(15, 23, 42))
        draw.text((450, 460), "Total Due:", fill=(15, 23, 42))
        draw.text((580, 460), "$5,457.55", fill=(16, 185, 129))
        img.save(invoice_path, quality=92)

    # 4. Executive Portrait (Face blur / privacy showcase)
    portrait_path = samples_dir / "executive-portrait.jpg"
    if not portrait_path.exists():
        img = Image.new("RGB", (800, 600), color=(17, 24, 39))
        draw = ImageDraw.Draw(img)
        # Studio gradient backdrop
        draw.rectangle([(0, 0), (800, 600)], fill=(31, 41, 55))
        # Person 1 (Center Left Face)
        # Shoulders / Suit
        draw.ellipse([(140, 360), (460, 680)], fill=(30, 58, 138))
        draw.polygon([(260, 360), (340, 360), (300, 450)], fill=(255, 255, 255))  # Shirt collar
        draw.polygon([(290, 390), (310, 390), (305, 520), (295, 520)], fill=(220, 38, 38))  # Tie
        # Face 1
        draw.ellipse(
            [(220, 160), (380, 340)], fill=(253, 186, 116), outline=(251, 146, 60), width=2
        )
        draw.ellipse([(260, 220), (280, 240)], fill=(30, 41, 59))  # Left Eye
        draw.ellipse([(320, 220), (340, 240)], fill=(30, 41, 59))  # Right Eye
        draw.arc([(270, 260), (330, 300)], start=0, end=180, fill=(185, 28, 28), width=3)  # Smile
        # Person 2 (Center Right Face)
        draw.ellipse([(460, 380), (740, 700)], fill=(88, 28, 135))
        # Face 2
        draw.ellipse([(520, 180), (660, 340)], fill=(245, 208, 169), outline=(217, 119, 6), width=2)
        draw.ellipse([(555, 230), (575, 250)], fill=(30, 41, 59))
        draw.ellipse([(605, 230), (625, 250)], fill=(30, 41, 59))
        draw.arc([(565, 270), (615, 300)], start=0, end=180, fill=(159, 18, 57), width=3)
        img.save(portrait_path, quality=92)

    # 5. Industrial Equipment (Visual Q&A showcase)
    industrial_path = samples_dir / "industrial-machine.jpg"
    if not industrial_path.exists():
        img = Image.new("RGB", (800, 600), color=(15, 23, 42))
        draw = ImageDraw.Draw(img)
        # Factory floor
        draw.rectangle([(0, 400), (800, 600)], fill=(51, 65, 85))
        # Robotic Arm Base
        draw.rectangle([(250, 350), (450, 420)], fill=(202, 138, 4), outline=(234, 179, 8), width=3)
        # Arm segment 1
        draw.polygon([(320, 350), (360, 350), (300, 180), (270, 190)], fill=(234, 179, 8))
        # Arm joint
        draw.ellipse([(265, 165), (315, 215)], fill=(71, 85, 105))
        # Arm segment 2
        draw.polygon([(290, 190), (320, 180), (480, 140), (470, 170)], fill=(234, 179, 8))
        # Gripper Claw
        draw.rectangle([(470, 130), (510, 180)], fill=(148, 163, 184))
        draw.polygon([(510, 130), (540, 110), (550, 130)], fill=(100, 116, 139))
        draw.polygon([(510, 170), (540, 190), (550, 170)], fill=(100, 116, 139))
        # Pressure Gauge Display
        draw.ellipse([(600, 200), (700, 300)], fill=(241, 245, 249), outline=(15, 23, 42), width=4)
        draw.text((625, 220), "PRESSURE", fill=(100, 116, 139))
        draw.text((630, 250), "142 PSI", fill=(239, 68, 68))
        draw.line([(650, 250), (680, 230)], fill=(220, 38, 38), width=3)
        img.save(industrial_path, quality=92)

    # 6. Product Packaging with QR Code (Barcode / QR Showcase)
    product_path = samples_dir / "product-packaging.jpg"
    if not product_path.exists():
        img = Image.new("RGB", (800, 600), color=(248, 250, 252))
        draw = ImageDraw.Draw(img)
        # Product Box
        draw.rectangle(
            [(160, 80), (640, 520)], fill=(255, 255, 255), outline=(14, 165, 233), width=4
        )
        draw.text((220, 120), "VISION STUDIO ULTRA 2026", fill=(14, 165, 233))
        draw.text((220, 150), "Enterprise Multimodal AI Accelerator Unit", fill=(100, 116, 139))
        # Stylized QR Code Pattern
        draw.rectangle([(220, 220), (420, 420)], fill=(255, 255, 255), outline=(0, 0, 0), width=3)
        # Position corners
        draw.rectangle([(235, 235), (285, 285)], fill=(0, 0, 0))
        draw.rectangle([(245, 245), (275, 275)], fill=(255, 255, 255))
        draw.rectangle([(252, 252), (268, 268)], fill=(0, 0, 0))

        draw.rectangle([(355, 235), (405, 285)], fill=(0, 0, 0))
        draw.rectangle([(365, 245), (395, 275)], fill=(255, 255, 255))
        draw.rectangle([(372, 252), (388, 268)], fill=(0, 0, 0))

        draw.rectangle([(235, 355), (285, 405)], fill=(0, 0, 0))
        draw.rectangle([(245, 365), (275, 395)], fill=(255, 255, 255))
        draw.rectangle([(252, 372), (268, 388)], fill=(0, 0, 0))

        # QR Grid data cells
        for r in range(4):
            for c in range(4):
                if (r + c) % 2 == 0:
                    draw.rectangle(
                        [(300 + c * 15, 300 + r * 15), (312 + c * 15, 312 + r * 15)], fill=(0, 0, 0)
                    )
        # Barcode underneath
        draw.rectangle(
            [(470, 240), (590, 400)], fill=(255, 255, 255), outline=(203, 213, 225), width=1
        )
        for i in range(12):
            w = 2 if i % 3 == 0 else 4
            draw.rectangle([(485 + i * 8, 260), (485 + i * 8 + w, 360)], fill=(0, 0, 0))
        draw.text((490, 370), "890123456789", fill=(71, 85, 105))
        img.save(product_path, quality=92)
