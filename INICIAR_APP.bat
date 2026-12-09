@echo off
title Ecobolsas Corazon Mio - Studio de Pedidos
cd /d "%~dp0"
echo Iniciando servidor en http://localhost:3000 ...
start "" http://localhost:3000
call npm.cmd start
pause
