# SMIU Smart Campus Navigation Demo

Use the two terminals in the [README](../README.md#start-the-application). Open the dashboard at `http://127.0.0.1:5173` and keep [Swagger UI](http://127.0.0.1:8000/docs) available if the audience wants to see the API contract. Allow about five minutes for the walkthrough.

| Step | What to show | What to explain |
| --- | --- | --- |
| 1. Campus network | Point out SMIU Main Building, Fountain Garden, Talpur House, and IT Tower. | The schematic uses the four confirmed outdoor locations and three confirmed bidirectional links. Walking costs come from the stored measurements. |
| 2. Find a route | Select **SMIU Main Building** as Start Location and **IT Tower** as Destination. Keep A* selected and choose **Find Route**. | A* minimizes the sum of stored walking distances. The four-stop result is **246.15 m**, **3 hops**, and **3 nodes expanded**. The displayed time comes from this search run. |
| 3. Run BFS and DFS | Switch to BFS and click **Find Route**. Repeat with DFS. | BFS minimizes hops. DFS finds the first goal in depth-first order. On this campus chain all three algorithms return the same route because each pair has one simple path. |
| 4. Compare | Click **Compare All**. Show the BFS, DFS, and A* cards and their ordered stops, status, and metrics. | Hop count and walking distance are different objectives. On the separate weighted test fixture, BFS chooses two hops costing 12 m and A* chooses three hops costing 3 m. Treat the displayed milliseconds as measurements of individual runs. |
| 5. Show on map | Select **Show on map** on the DFS card. | The card becomes active, the map and summary show DFS, and exploration returns to the first entry in a paused state. |
| 6. Replay exploration | Click **Next step**, use **Previous step**, or focus the slider and press an arrow key. Use **Play/Pause** and **Restart**. Stop on IT Tower at **Step 4 / 4**. | The diamond marks the current node and rings mark earlier nodes. The blue line remains the final walking route. The search selects four nodes including the goal. It stops at the goal before examining its outgoing actions, so the expanded count is three. |
| 7. Same location | Set both fields to **SMIU Main Building** and choose **Find Route** or **Compare All**. | The response has one stop, no route edges, zero walking distance, zero hops, and zero expansions. Its one exploration entry needs no playback progression. |

## Verification before presenting

- Check that `/api/health` returns `{"status":"ok"}` and that the dashboard loads all four destinations.
- Verify the end-to-end route and check **Compare All** once. Search times can vary between demonstrations.
- With reduced motion enabled, use **Next step**, **Previous step**, and the slider. The timeline advances instantly through those manual controls.
- For a recovery demonstration, stop FastAPI in its own terminal, attempt a route, restart FastAPI with the README command, and choose **Retry**. The form preserves the chosen endpoints.

## Show the basemap

If a Demo Key is configured, switch between **Road** and **Satellite**, then select **Fit campus**. Explain that the lines show approved graph connections between pins and that the actual walking-path geometry still needs verification. The recorded distances come from the approved graph. Use the schematic when Google Maps is unavailable.
