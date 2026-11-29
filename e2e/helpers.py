from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait

TIMEOUT = 20


def wait_for(driver, condition):
    return WebDriverWait(driver, TIMEOUT).until(condition)


def register(driver, app_url, user):
    driver.get(f"{app_url}/register")
    fill(driver, "form input:not([type=email]):not([type=password])", user["name"])
    fill(driver, "input[type=email]", user["email"])
    fill(driver, "input[type=password]", user["password"])
    driver.find_element(By.CSS_SELECTOR, "form button.primary").click()
    # After registration the app lands on the measurements page.
    wait_for(driver, EC.presence_of_element_located((By.CSS_SELECTOR, "table, .card h2")))


def login(driver, app_url, user):
    """Logs in and waits until the app has left the login page (or shows an error)."""
    driver.get(f"{app_url}/login")
    fill(driver, "input[type=email]", user["email"])
    fill(driver, "input[type=password]", user["password"])
    driver.find_element(By.CSS_SELECTOR, "form button.primary").click()
    wait_for(driver, lambda d: "/login" not in d.current_url or d.find_elements(By.CSS_SELECTOR, "[role=alert]"))
    assert "/login" not in driver.current_url, "login failed"


def fill(driver, selector, value):
    field = wait_for(driver, EC.element_to_be_clickable((By.CSS_SELECTOR, selector)))
    field.clear()
    field.send_keys(value)


def nav(driver, label):
    link = wait_for(driver, EC.element_to_be_clickable((By.LINK_TEXT, label)))
    link.click()


def body_text(driver):
    return driver.find_element(By.TAG_NAME, "body").text
