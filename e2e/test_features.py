"""Selenium checks for the day-switch flicker, navigation, inline measurement editing,
settings (colour, side, theme) and the calculator. Each test registers its own account."""
import time

from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC

from helpers import body_text, fill, login, nav, register, wait_for

CLAIM_OLIWIA = "//button[contains(., 'Assign to my account')]"


def claim_oliwia(driver, app_url, new_user):
    register(driver, app_url, new_user)
    nav(driver, "Account & couple")
    wait_for(driver, EC.element_to_be_clickable((By.XPATH, CLAIM_OLIWIA))).click()
    wait_for(driver, EC.text_to_be_present_in_element((By.CSS_SELECTOR, "body"), "Start data assigned"))


def test_duommy_brand_opens_plan_and_plan_tab_is_gone(driver, app_url, new_user):
    register(driver, app_url, new_user)
    nav_labels = [a.text for a in driver.find_elements(By.CSS_SELECTOR, "nav.nav a")]
    assert "Meal plan" not in nav_labels and "Plan" not in nav_labels, f"plan tab should be removed, nav is {nav_labels}"
    wait_for(driver, EC.element_to_be_clickable((By.CSS_SELECTOR, "a.brand"))).click()
    wait_for(driver, EC.url_contains("/plan"))


def test_day_switch_never_removes_the_meal_table(driver, app_url, plan_account):
    login(driver, app_url, plan_account)
    driver.get(f"{app_url}/plan")
    wait_for(driver, EC.presence_of_element_located((By.CSS_SELECTOR, "[data-testid=meals]")))
    next_button = driver.find_element(By.CSS_SELECTOR, "[data-testid=day-next]")
    # Sample the DOM every few milliseconds while switching day, record whether the table ever disappears.
    driver.execute_script("""
        window.__gaps = 0; window.__samples = 0;
        window.__timer = setInterval(() => {
            window.__samples++;
            if (!document.querySelector('[data-testid=meals]')) window.__gaps++;
        }, 5);
    """)
    next_button.click()
    wait_for(driver, EC.text_to_be_present_in_element((By.CSS_SELECTOR, "[data-testid=day-title]"), "Pizza"))
    time.sleep(1.5)
    driver.execute_script("clearInterval(window.__timer)")
    gaps = driver.execute_script("return window.__gaps")
    samples = driver.execute_script("return window.__samples")
    assert samples > 20, "sampling did not run"
    assert gaps == 0, f"meal table disappeared {gaps} times out of {samples} samples"


def test_settings_theme_applies_to_document(driver, app_url, new_user):
    register(driver, app_url, new_user)
    nav(driver, "Account & couple")
    dark = wait_for(driver, EC.element_to_be_clickable((By.XPATH, "//*[self::button or self::label][contains(., 'Dark') or contains(., 'Ciemny')]")))
    dark.click()
    wait_for(driver, lambda d: d.find_element(By.TAG_NAME, "html").get_attribute("data-theme") == "dark")


def test_settings_person_colour_is_saved(driver, app_url, new_user):
    register(driver, app_url, new_user)
    nav(driver, "Account & couple")
    pink = (By.XPATH, "//button[@aria-label='Pink']")
    wait_for(driver, EC.element_to_be_clickable(pink)).click()
    wait_for(driver, lambda d: d.find_element(*pink).get_attribute("aria-pressed") == "true")
    driver.refresh()
    wait_for(driver, EC.presence_of_element_located(pink))
    assert driver.find_element(*pink).get_attribute("aria-pressed") == "true"


def test_measurement_added_inline_and_edited_inline(driver, app_url, new_user):
    register(driver, app_url, new_user)
    driver.get(f"{app_url}/pomiary")
    assert "Add measurement" not in body_text(driver), "the separate form section must be gone"
    add_row = wait_for(driver, EC.presence_of_element_located((By.CSS_SELECTOR, "tr.meas-add")))
    add_row.find_element(By.CSS_SELECTOR, "input[inputmode='decimal']").send_keys("80.5")
    add_row.find_element(By.CSS_SELECTOR, "button.primary").click()
    wait_for(driver, EC.text_to_be_present_in_element((By.CSS_SELECTOR, "table tbody"), "80.5"))

    wait_for(driver, EC.element_to_be_clickable((By.XPATH, "//tbody//button[normalize-space()='Edit']"))).click()
    row = (By.XPATH, "//tbody/tr[.//button[normalize-space()='Save']]")
    field = wait_for(driver, EC.element_to_be_clickable((By.XPATH, "//tbody/tr[.//button[normalize-space()='Save']]//input[@inputmode='decimal']")))
    field.clear()
    field.send_keys("79.0")
    wait_for(driver, EC.element_to_be_clickable((By.XPATH, "//tbody/tr[.//button[normalize-space()='Save']]//button[normalize-space()='Save']"))).click()
    wait_for(driver, EC.text_to_be_present_in_element((By.CSS_SELECTOR, "table tbody"), "79.0"))


def test_calculator_page_opens(driver, app_url, new_user):
    register(driver, app_url, new_user)
    nav(driver, "Calculator")
    wait_for(driver, EC.url_contains("/kalkulator"))
    assert driver.find_elements(By.CSS_SELECTOR, "input[inputmode='decimal']")
