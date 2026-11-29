"""Browser fixtures. The browser runs in the `chrome` container, the app is reached by its
compose service name (APP_URL), so nothing runs on the host."""
import os
import uuid

import pytest
from selenium import webdriver
from selenium.webdriver.chrome.options import Options

APP_URL = os.environ.get("APP_URL", "http://web-dev:5173").rstrip("/")
SELENIUM_URL = os.environ.get("SELENIUM_URL", "http://chrome:4444/wd/hub")


@pytest.hookimpl(hookwrapper=True, tryfirst=True)
def pytest_runtest_makereport(item, call):
    outcome = yield
    rep = outcome.get_result()
    setattr(item, "rep_" + rep.when, rep)


@pytest.fixture
def driver(request):
    options = Options()
    options.add_argument("--window-size=1280,900")
    options.add_argument("--lang=en-US")
    drv = webdriver.Remote(command_executor=SELENIUM_URL, options=options)
    drv.implicitly_wait(2)
    yield drv
    failed = getattr(request.node, "rep_call", None) and request.node.rep_call.failed
    if failed:
        os.makedirs("/tests/artifacts", exist_ok=True)
        name = request.node.name
        drv.save_screenshot(f"/tests/artifacts/{name}.png")
        print(f"\n[diagnostic] url={drv.current_url}\n[diagnostic] body={drv.find_element('tag name', 'body').text[:800]!r}")
    drv.quit()


@pytest.fixture
def app_url():
    return APP_URL


@pytest.fixture
def new_user():
    """A fresh account per test, so tests never depend on each other."""
    suffix = uuid.uuid4().hex[:10]
    return {"email": f"e2e-{suffix}@test.pl", "password": "haslo-e2e-123", "name": f"E2E{suffix[:4]}"}
