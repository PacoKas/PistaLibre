@echo off
cd /d "%~dp0"
start "" http://localhost:8123
python servidor.py 8123
