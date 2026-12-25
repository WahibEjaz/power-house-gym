#!/bin/sh
# Renders every picture and saves it as WebP with a transparent background
cd "$(dirname "$0")"; mkdir -p /tmp/gym
r() { python3 gym.py "$@" 2>&1 | grep -E "DONE|Error"; }
r hero 1800 1200 56; r disc 900 900 64
for k in day month quarter year; do r $k 1300 780 48; done
for k in strength coaching boxing yoga cardio women; do r $k 1200 960 52; done
echo ALL
