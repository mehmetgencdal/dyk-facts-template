#!/bin/sh
# Send a file to the owner's Telegram via the paired bot.
# Usage: tools/send_telegram.sh <file> ["caption"]
#        tools/send_telegram.sh -m "text message"
# Token comes from ~/.claude/channels/telegram/.env (never printed); chat id = first allowFrom entry.
set -e
STATE="${TELEGRAM_STATE_DIR:-${CLAUDE_CONFIG_DIR:-$HOME/.claude}/channels/telegram}"
set -a; . "$STATE/.env"; set +a
CHAT=$(python3 -c "import json,sys; print(json.load(open(sys.argv[1]))['allowFrom'][0])" "$STATE/access.json")
if [ "$1" = "-m" ]; then
  curl -sS -X POST "https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage" \
    --form-string chat_id="$CHAT" --form-string text="$2" \
    | python3 -c "import json,sys; r=json.load(sys.stdin); print('sent' if r.get('ok') else r)"
  exit 0
fi
FILE="$1"; CAPTION="${2:-}"
[ -f "$FILE" ] || { echo "file not found: $FILE" >&2; exit 1; }
case "$FILE" in
  *.mp4|*.mov) METHOD=sendVideo; FIELD=video; EXTRA="--form-string supports_streaming=true" ;;
  *.png|*.jpg|*.jpeg) METHOD=sendPhoto; FIELD=photo; EXTRA="" ;;
  *.m4a|*.mp3) METHOD=sendAudio; FIELD=audio; EXTRA="" ;;
  *) METHOD=sendDocument; FIELD=document; EXTRA="" ;;
esac
# shellcheck disable=SC2086
curl -sS -X POST "https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/${METHOD}" \
  --form-string chat_id="$CHAT" --form-string caption="$CAPTION" $EXTRA -F "$FIELD=@$FILE" \
  | python3 -c "import json,sys; r=json.load(sys.stdin); print('sent' if r.get('ok') else r)"
