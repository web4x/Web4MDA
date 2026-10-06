cd /var/dev/Workspaces/web4x/Web4MDA
for i in $(seq 1 55); do
  git fetch -q origin 2>/dev/null
  hit=$(git log --format='%h %s' 25bbd76..origin/main -- '*GenClaims*' | head -n 1)
  if [ -n "$hit" ]; then echo "LANDED: $hit"; echo "origin/main now: $(git rev-parse --short origin/main)"; exit 0; fi
  sleep 60
done
echo "no GenClaims commit on origin after 55 min (origin/main $(git rev-parse --short origin/main))"
