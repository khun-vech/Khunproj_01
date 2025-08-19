import os
from playwright.sync_api import sync_playwright, expect, Page

def run_verification(page: Page):
    """
    This script verifies the functionality of the Network Equipment Matching Game.
    """
    # 1. Navigate to the local index.html file.
    file_path = 'file://' + os.path.abspath('index.html')
    page.goto(file_path)

    # Wait for the game board to be populated with cards.
    expect(page.locator('.card').first).to_be_visible()

    # 2. Take a screenshot of the initial game board.
    expect(page.get_by_text("เกมจับคู่อุปกรณ์เครือข่าย")).to_be_visible()
    page.screenshot(path="jules-scratch/verification/screenshot-1-board.png")

    # 3. Find and click a matching pair (Router).
    # The cards are hidden, so we can't locate by text/image.
    # Instead, we use the 'data-id' attribute which is always present.
    # The Router has id: 1.
    router_cards = page.locator('[data-id="1"]')

    # Click both cards with data-id="1"
    router_cards.first.click()
    router_cards.last.click()

    # 4. Wait for the modal to appear and take a screenshot.
    modal = page.locator("#info-modal")
    expect(modal).to_be_visible(timeout=2000)
    expect(modal.get_by_text("เราเตอร์")).to_be_visible()
    page.screenshot(path="jules-scratch/verification/screenshot-2-modal.png")

    # 5. Close the modal.
    modal.locator(".close-btn").click()
    expect(modal).not_to_be_visible()

    # 6. Force the game to end to show the quiz.
    # This is a test-only shortcut to avoid having to play the whole game.
    page.evaluate("""() => {
        matchedPairs = networkDevices.length;
        hideDeviceInfo();
    }""")

    # 7. Verify the quiz is displayed and take the final screenshot.
    quiz_container = page.locator("#quiz-container")
    expect(quiz_container).to_be_visible()
    expect(quiz_container.get_by_text("แบบทดสอบความรู้")).to_be_visible()
    page.screenshot(path="jules-scratch/verification/verification.png")


def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()
        run_verification(page)
        browser.close()

if __name__ == "__main__":
    main()
