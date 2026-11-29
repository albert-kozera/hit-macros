"""Screenshots for visual review (not assertions). Output goes to e2e/artifacts (gitignored)."""
import os

from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC

from conftest import APP_URL, SELENIUM_URL
from helpers import login, wait_for


def shot(width, height, name, user):
    opts = Options()
    opts.add_argument(f"--window-size={width},{height}")
    opts.add_argument("--lang=pl-PL")
    drv = webdriver.Remote(command_executor=SELENIUM_URL, options=opts)
    try:
        login(drv, APP_URL, user)
        drv.get(f"{APP_URL}/plan")
        wait_for(drv, EC.presence_of_element_located((By.CSS_SELECTOR, "[data-testid=meals]")))
        os.makedirs("/tests/artifacts", exist_ok=True)
        drv.save_screenshot(f"/tests/artifacts/{name}.png")
    finally:
        drv.quit()


def test_visual_plan(plan_account):
    shot(390, 844, "plan-phone", plan_account)
    shot(1280, 900, "plan-desktop", plan_account)
