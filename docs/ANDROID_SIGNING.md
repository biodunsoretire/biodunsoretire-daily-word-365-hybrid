# Persistent Android signing key

The hybrid Android app uses package ID `io.github.biodunsoretire.dailyword365hybrid`.
Every installable APK must be signed with the same private key or Android will reject
an update as a package/signature conflict.

## GitHub Actions secrets

Open the repository's **Settings → Secrets and variables → Actions → New repository secret**
and add these four secrets. Use the values from the locally generated signing materials
provided separately; do not commit the keystore or passwords to this repository.

| Secret name | Value |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | Entire one-line Base64 contents of `ANDROID_KEYSTORE_BASE64.txt` |
| `ANDROID_KEYSTORE_PASSWORD` | Value named `ANDROID_KEYSTORE_PASSWORD` in the private secrets note |
| `ANDROID_KEY_ALIAS` | `dailyword365hybrid` |
| `ANDROID_KEY_PASSWORD` | Value named `ANDROID_KEY_PASSWORD` in the private secrets note |

After all four secrets are saved, run **Actions → Hybrid Android Debug Build → Run workflow**.
The workflow now signs the output APK with this persistent key and verifies its signature
before uploading it as `daily-word-365-hybrid-signed`.

## One-time installation transition

The earlier debug APKs were signed with temporary GitHub runner debug keys. Android cannot
update an app signed by a different key, even when the package ID is identical. After the
first consistently signed APK has been built and downloaded, uninstall only the earlier
**Daily Word 365 - Hybrid** test app, then install the new signed APK. This one-time
uninstall can erase that test app's local data. Do not uninstall the separate original
Daily Word 365 app.

Keep the `.jks` file and both passwords backed up securely. Losing this key prevents
future in-place updates signed with it. Never upload the keystore or passwords to GitHub
as repository files, commit them, or share them publicly.
