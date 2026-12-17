#!/usr/bin/env bash
# Killer.ai Android app test on a real Android system (the emulator in the "Killer.ai Android app" workflow):
# installs the APK, opens it, checks Killer's page is there, asks a real question and waits for the answer,
# presses Back, and fails on a crash or a JavaScript error. Screenshots go to test-shots/.
set -u
APK="$1"; PKG=ai.killer.app; OUT=test-shots; mkdir -p "$OUT"
fail=0; step() { echo; echo "=== $*"; }
ADB=$(command -v adb); adb() { timeout 60 "$ADB" "$@"; }   # a lost emulator must not freeze the test
alive() { [ "$(timeout 10 "$ADB" get-state 2>/dev/null)" = device ] || { echo "FAIL: the emulator stopped (not the app: see the emulator log above)"; exit 2; }; }
dump() { adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1; adb shell cat /sdcard/ui.xml 2>/dev/null; }
texts() { grep -oE '(text|content-desc|hint)="[^"]+"' | sed -E 's/^[a-z-]+="(.*)"$/\1/' | sort -u; }
shot() { adb shell screencap -p /sdcard/s.png && adb pull /sdcard/s.png "$OUT/$1.png" >/dev/null; }

step "install"
adb install -r "$APK" || { echo "FAIL: install"; exit 1; }
adb shell dumpsys package $PKG | grep -E "versionName|versionCode" | head -2
adb logcat -c

step "open"
adb shell am start -W -n $PKG/.MainActivity | grep -E "Status|TotalTime"
ok=0
for i in $(seq 1 30); do sleep 2; alive; if dump | grep -q "Free usage"; then ok=1; break; fi; done
shot 1-open
if [ $ok = 1 ]; then echo "OK: Killer's page is showing"; else echo "FAIL: Killer's page did not appear"; fail=1; fi
echo "--- what is on screen:"; dump | texts | head -40

step "ask a real question"
B=$(dump | grep -oE 'class="android.widget.EditText"[^>]*bounds="\[[0-9]+,[0-9]+\]\[[0-9]+,[0-9]+\]"' | grep -oE '\[[0-9]+,[0-9]+\]\[[0-9]+,[0-9]+\]' | head -1)
if [ -z "$B" ]; then echo "FAIL: no question box"; fail=1; else
  read X1 Y1 X2 Y2 < <(echo "$B" | grep -oE '[0-9]+' | tr '\n' ' ')
  adb shell input tap $(( (X1 + X2) / 2 )) $(( (Y1 + Y2) / 2 )); sleep 1
  adb shell input text 'What%sis%s17%stimes%s23?'; sleep 1
  shot 2-typed
  adb shell input keyevent 66
  got=0
  for i in $(seq 1 36); do sleep 5; alive; D=$(dump); if echo "$D" | grep -q "391" && echo "$D" | grep -qE "requests? \("; then got=1; break; fi; done
  shot 3-answer
  echo "--- answer screen:"; dump | texts | grep -vE '^(Sonic|Supra|Flash|Pro|Astra|NoMistake)$' | head -40
  if [ $got = 1 ]; then echo "OK: Killer answered (391)"; else echo "FAIL: no finished answer with 391 after 3 minutes"; fail=1; fi
fi

step "Back button"
alive
adb shell input keyevent 4; sleep 2
adb shell input keyevent 4; sleep 2
R=$(adb shell dumpsys activity activities | grep -E "mResumedActivity|topResumedActivity" | head -1)
echo "$R"
if echo "$R" | grep -q $PKG; then echo "FAIL: Back did not leave the app"; fail=1; else echo "OK: Back went to the home screen"; fi
if adb shell pidof $PKG >/dev/null; then echo "OK: app still running in the background"; else echo "NOTE: app process ended"; fi
adb shell am start -n $PKG/.MainActivity >/dev/null; sleep 3; shot 4-reopened
if dump | grep -q "391"; then echo "OK: reopened with the chat kept"; else echo "NOTE: chat not visible after reopening"; fi

step "crashes and JavaScript errors"
alive
adb logcat -d > "$OUT/logcat.txt"
# a crash of Killer itself: AndroidRuntime prints "Process: ai.killer.app" under FATAL EXCEPTION
CR=$(grep -A3 "FATAL EXCEPTION" "$OUT/logcat.txt" | grep -B1 -A2 "Process: $PKG" | head -8)
if [ -n "$CR" ]; then echo "$CR"; echo "FAIL: the app crashed"; fail=1; else echo "OK: no crash"; fi
grep -c "FATAL EXCEPTION" "$OUT/logcat.txt" | xargs -I{} echo "    (crashes of any app in the log: {})"
JS=$(grep -E "Capacitor/Console.*(Uncaught|TypeError|ReferenceError|SyntaxError)" "$OUT/logcat.txt" | head -10)
if [ -n "$JS" ]; then echo "$JS"; echo "FAIL: JavaScript errors"; fail=1; else echo "OK: no JavaScript errors"; fi
grep -E "Capacitor/Console" "$OUT/logcat.txt" | grep -viE "verbose|debug" | head -15

echo; if [ $fail = 0 ]; then echo "ALL CHECKS PASSED"; else echo "SOME CHECKS FAILED"; fi
exit $fail
