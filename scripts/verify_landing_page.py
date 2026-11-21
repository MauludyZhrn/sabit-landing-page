import os
import re

INSTALLER_URL = 'https://github.com/MauludyZhrn/Sabit/releases/latest/download/Sabit-Setup-v1.1.1-x64.exe'
INSTALLER_FILENAME = 'Sabit-Setup-v1.1.1-x64.exe'


def verify():
    print('=== SABIT LANDING PAGE VERIFICATION SUITE ===')

    # 1. Read index.html and config.ts
    with open('index.html', encoding='utf-8') as f:
        html = f.read()
    with open(os.path.join('src', 'config.ts'), encoding='utf-8') as f:
        config_ts = f.read()

    # 2. Check internal anchor links
    anchors = re.findall(r'href="(#[a-zA-Z0-9_\-]+)"', html)
    unique_anchors = set(anchors)
    ids = set(re.findall(r'id="([a-zA-Z0-9_\-]+)"', html))

    print(f'\n[1] Checking Anchor Links ({len(unique_anchors)} unique):')
    missing_targets = []
    for a in unique_anchors:
        target_id = a[1:]
        if target_id not in ids:
            missing_targets.append(a)
            print(f'  FAIL: Missing target ID for anchor: {a}')
        else:
            print(f'  OK: {a} -> #{target_id} found')
    assert not missing_targets, f'Missing anchor targets: {missing_targets}'
    print('  PASS: All internal anchor links resolve successfully!')

    # 3. Check all referenced static assets in index.html
    print('\n[2] Checking Static Assets in index.html:')
    srcs = re.findall(r'(?:src|href)="(/(?:assets|textures|downloads)[^"]+)"', html)
    unique_srcs = set(srcs)
    missing_assets = []
    for src in unique_srcs:
        local_path = os.path.join('public', src.lstrip('/'))
        if os.path.exists(local_path):
            size = os.path.getsize(local_path)
            print(f'  OK: {src} exists ({size:,} bytes)')
        else:
            missing_assets.append(src)
            print(f'  FAIL: Missing asset: {src} -> {local_path}')
    assert not missing_assets, f'Missing static assets: {missing_assets}'
    print('  PASS: All referenced images, textures, and logos exist on disk!')

    # 4. Check centralized GitHub Releases v1.1.1 configuration (no large binary committed to public/downloads)
    print('\n[3] Checking Installer Release Configuration:')
    assert INSTALLER_URL in html, 'index.html must reference v1.1.1 GitHub Releases download URL'
    assert INSTALLER_URL in config_ts, 'src/config.ts must default to v1.1.1 GitHub Releases download URL'
    assert INSTALLER_FILENAME in html and INSTALLER_FILENAME in config_ts, 'Installer filename mismatch'
    print(f'  OK: GitHub Releases asset configured: {INSTALLER_URL}')

    # 5. Check CSS Responsive Breakpoints & Overflow
    print('\n[4] Checking CSS Breakpoints & Overflow Protection:')
    with open('src/styles.css', encoding='utf-8') as f:
        css = f.read()

    for bp in ['1024px', '768px', '480px']:
        assert bp in css, f'Media query for {bp} missing!'
        print(f'  OK: Media query for {bp} defined in styles.css')

    assert ('overflow-x: clip' in css or 'overflow-x: hidden' in css), 'Horizontal overflow prevention missing!'
    print('  OK: Horizontal overflow prevention rules present on html/body')

    # 6. Check WCAG Reduced Motion & Pause Control
    print('\n[5] Checking WCAG 2.2.2 & Accessibility:')
    assert 'prefers-reduced-motion' in css, 'prefers-reduced-motion missing'
    assert 'motion-paused' in css, '.motion-paused missing'
    assert 'id="motion-toggle-btn"' in html, '#motion-toggle-btn missing'
    assert 'id="mobile-nav-drawer"' in html and 'id="mobile-menu-toggle"' in html, 'Mobile drawer missing'
    print('  PASS: WCAG & mobile drawer checks passed.')

    print('\n=== ALL AUTOMATED CHECKS PASSED SUCCESSFULLY ===')


if __name__ == '__main__':
    verify()
