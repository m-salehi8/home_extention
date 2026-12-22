"""Measure two-tab note synchronization in a throwaway extension profile."""
import os
import tempfile
import time
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

extension = Path('dist').resolve()
text = 'abcdefghijklmnopqrst'
selector = '.desk-rail-widget-note textarea'
with sync_playwright() as playwright, tempfile.TemporaryDirectory() as profile:
    browser = playwright.chromium.launch_persistent_context(
        profile,
        executable_path=os.environ.get('CHROME_PATH', playwright.chromium.executable_path),
        headless=True,
        ignore_default_args=['--disable-extensions'],
        args=[f'--disable-extensions-except={extension}', f'--load-extension={extension}'],
    )
    workers = browser.service_workers
    worker = workers[0] if workers else browser.wait_for_event('serviceworker')
    url = worker.url.rsplit('/', 1)[0] + '/newtab.html'
    worker.evaluate("""async () => {
      const cards = Array.from({length:3000}, (_, i) => ({
        id:String(i), title:'Item '+i, url:'https://example.org/'+i, status:'inbox',
        source:'manual', intent:'try', note:'', type:'tool', createdAt:Date.now(),
        lastOpenedAt:null, description:'', excerpt:'', favicon:''
      }))
      await chrome.storage.local.set({'yadam-state':{cards, shortcuts:[], dailyNote:''}})
    }""")
    reader, writer = browser.new_page(), browser.new_page()
    for tab in [reader, writer]:
        tab.goto(url)
        expect(tab.locator('.intent-row')).to_have_count(60)
    writer.wait_for_timeout(800)
    writer.evaluate("""() => {
      window.chars = 0
      chrome.storage.onChanged.addListener(changes => {
        for (const change of Object.values(changes))
          window.chars += JSON.stringify(change.newValue ?? '').length
      })
    }""")
    start = time.monotonic()
    writer.locator(selector).press_sequentially(text)
    expect(reader.locator(selector)).to_have_value(text, timeout=60000)
    print('Seconds:', round(time.monotonic() - start, 3))
    print('Changed JSON characters:', writer.evaluate('window.chars'))
    writer.reload()
    expect(writer.locator(selector)).to_have_value(text)
    browser.close()
