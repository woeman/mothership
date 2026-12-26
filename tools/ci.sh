#!/bin/bash
# tools/ci.sh '<jobs json array>' : commits everything, asks GitHub for pictures, waits, prints the folder.
# One job: {"name":"soosh-a","id":"soosh","style":"calm","at":[15,40,80]}  Other options: w,h,url,touch,acts,keep,frameEval
cd "$(dirname "$0")/.."; ID=$(date +%H%M%S)-$RANDOM; exec 9>/tmp/ci.lock
flock 9; echo "$1" | jq -c --arg id $ID '{id:$id,jobs:.}' > ci/request.json || exit 1
git add -A; git commit -qm "Try: $(echo "$1" | jq -r '[.[].name]|join(", ")' | cut -c1-80)

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"
for i in 1 2 3 4 5; do git push -q -u origin HEAD 2>/tmp/push.err && break; git pull --rebase -q origin claude/project-thread-48i2sx; sleep 1; done; flock -u 9
for i in $(seq 1 ${WAIT:-110}); do sleep 5; if git fetch -q origin claude/project-thread-48i2sx 2>/dev/null; git cat-file -e origin/claude/project-thread-48i2sx:shots/$ID/done.txt 2>/dev/null; then
 mkdir -p /home/user/tv/shots/$ID; git archive origin/claude/project-thread-48i2sx shots/$ID | tar -x -C /home/user/tv/shots/$ID --strip-components=2; echo "/home/user/tv/shots/$ID"; ls -R /home/user/tv/shots/$ID | head -40
 for j in /home/user/tv/shots/$ID/*/log.json; do jq -c '{n:.job.name,secs,errors:.errors[:8],events:[(.events//[])[]|select(.event!="fps")][:14],fps:[(.events//[])[]|select(.event=="fps")|.fps][-6:],fe:.frameEval}' $j | cut -c1-1800; done; exit 0; fi; done; echo "still waiting for $ID"; exit 2
