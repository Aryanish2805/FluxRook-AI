# FluxRook AI

**Follow the money. Flag the risk.**

Extract the entire folder before opening the files.

- **Online** — https://finstream-aryanish.vercel.app/ shows the synthetic feed, risk models and cloud review workspaces. The hosting account uses trial resources.
- **Offline** — open FluxRook-Demo.html directly for 600 saved payments. Open model/Threshold-Lab.html for the interactive evaluation. No credentials or installations are needed.
- **Local application** — install Python 3.12 and use the commands below. Open http://127.0.0.1:8000/home/ for the editorial homepage or http://127.0.0.1:8000/ for the dashboard. This runs a local simulator with SQLite. Review marks are local. The hosted key-based workspaces require Vercel private storage.

## Windows PowerShell

~~~powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe app.py
~~~

## Linux or macOS

~~~sh
python3.12 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python app.py
~~~

## Development

The React build is included. Install Node 24 for development and model parity tests. In web/ run npm ci and npm run build to refresh the FastAPI dashboard. To refresh the downloadable demo without changing its data, run the following from the project root.

~~~sh
node web/rebuild-demo.cjs
~~~

Read GUIDE.md for the optional Docker pipeline and cloud settings. The private Railway Kafka and SQLite services and scheduled Spark job are separate from the full Docker stack. No cloud keys, account data, runtime databases or dependency folders are included. All payments are simulated.
