"""End-to-end tests in a real browser (Selenium, headless Chrome in a container)."""
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC

from helpers import body_text, fill, login, nav, register, wait_for


def test_register_then_add_measurement(driver, app_url, new_user):
    register(driver, app_url, new_user)
    driver.get(f"{app_url}/pomiary")
    add_row = wait_for(driver, EC.presence_of_element_located((By.CSS_SELECTOR, "tr.meas-add")))
    add_row.find_element(By.CSS_SELECTOR, "input[inputmode='decimal']").send_keys("77.5")  # first decimal input is weight
    add_row.find_element(By.CSS_SELECTOR, "button.primary").click()
    wait_for(driver, EC.text_to_be_present_in_element((By.CSS_SELECTOR, "table tbody"), "77.5"))
    assert "77.5" in driver.find_element(By.CSS_SELECTOR, "table tbody").text


def test_couple_claims_start_data_and_plan_shows_macros(driver, app_url, plan_account):
    # plan_account claimed the start data once for the session (see conftest.py).
    login(driver, app_url, plan_account)
    driver.get(f"{app_url}/plan")
    # Day 1 totals for Oliwia, as computed from the old app's formulas.
    wait_for(driver, EC.text_to_be_present_in_element((By.CSS_SELECTOR, ".meal-table tfoot"), "1717 kcal"))
    assert "2708 kcal" in driver.find_element(By.CSS_SELECTOR, ".meal-table tfoot").text


def test_plan_shopping_tick_survives_reload(driver, app_url, plan_account):
    login(driver, app_url, plan_account)
    driver.get(f"{app_url}/plan")

    first_box = wait_for(driver, EC.element_to_be_clickable((By.CSS_SELECTOR, ".shop-list input[type=checkbox]")))
    first_box.click()
    assert first_box.is_selected()

    driver.refresh()
    box = wait_for(driver, EC.presence_of_element_located((By.CSS_SELECTOR, ".shop-list input[type=checkbox]")))
    assert box.is_selected(), "ticked shopping item was lost after reload"


def test_language_switch_to_polish_persists(driver, app_url, new_user):
    register(driver, app_url, new_user)
    wait_for(driver, EC.element_to_be_clickable((By.XPATH, "//button[normalize-space()='PL']"))).click()
    driver.get(f"{app_url}/pomiary")
    wait_for(driver, EC.text_to_be_present_in_element((By.CSS_SELECTOR, "body"), "Dodaj"))
    driver.refresh()
    wait_for(driver, EC.text_to_be_present_in_element((By.CSS_SELECTOR, "body"), "Dodaj"))
    assert "Add measurement" not in body_text(driver)


def test_wrong_password_shows_translated_error(driver, app_url, new_user):
    register(driver, app_url, new_user)
    wait_for(driver, EC.element_to_be_clickable((By.XPATH, "//button[normalize-space()='Log out']"))).click()
    driver.get(f"{app_url}/login")
    fill(driver, "input[type=email]", new_user["email"])
    fill(driver, "input[type=password]", "zle-haslo-999")
    driver.find_element(By.CSS_SELECTOR, "form button.primary").click()
    alert = wait_for(driver, EC.presence_of_element_located((By.CSS_SELECTOR, "[role=alert]")))
    assert "Wrong e-mail or password" in alert.text
