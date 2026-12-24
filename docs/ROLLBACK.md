# Rollback

Original game is never modified. To go back to the exact original:

1. Restore baseline: `git -C haveli reset --hard 98307d9` (pre-rename checkpoint incl. original + v2), or simply play `backup/Andheri_Haveli_3D_Modes_Controls_ORIGINAL.html` — verify with `sha256sum -c backup/original.sha256`.
2. Current build files: `RAAZ_The_Forgotten.html` (v3 game), `Andheri_Haveli_3D_Modes_Controls_v2.html` (v2), `RAAZ_The_Forgotten.apk`.
3. Roll forward: `git pull` / re-run `android-app/build.sh` (needs offline tools listed in SETUP.md; keystore in `android-app/keystore/` excluded from git — regenerate = new signing identity, uninstall old app first).
