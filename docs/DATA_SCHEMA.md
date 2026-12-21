# Campus Graph Data Schema

The SMIU Main Campus routing dataset covers outdoor pedestrian navigation only. It is a JSON object with these required fields.

| Field | Type | Contents |
| --- | --- | --- |
| `metadata` | Object | Distance unit, projected coordinate reference system, heuristic scale, and source records. |
| `nodes` | Array of objects | Verified routing points for destinations and any required path junctions. |
| `edges` | Array of objects | Verified directed walkable connections between nodes. |

## Confirmed Campus Locations

The project owner confirmed these four outdoor Google Maps pins as the routing points.

| Location | Latitude (WGS 84) | Longitude (WGS 84) |
| --- | ---: | ---: |
| SMIU Main Building | 24.85056859841438 | 67.00411366981363 |
| Fountain Garden | 24.850450308230254 | 67.00410809127307 |
| Talpur House | 24.850349303110892 | 67.00496237485392 |
| IT Tower | 24.85082755553631 | 67.00612377135982 |

## Confirmed Outdoor Walking Connections

The project owner confirmed travel in both directions for these three connections. Each distance is the latest approved manual measurement for the connection and applies in both directions.

| From | To | Travel direction | Walking distance |
| --- | --- | --- | --- |
| SMIU Main Building | Fountain Garden | Both directions | 12.93 m |
| Fountain Garden | Talpur House | Both directions | 105.93 m |
| Talpur House | IT Tower | Both directions | 127.29 m |

The route through all three connections totals 246.15 m. The earlier 234.55 m measurement between IT Tower and SMIU Main Building is historical and is excluded from the edge list.

## Nodes

Each node represents one exact outdoor point where a route can arrive or continue.

| Field | Type | Requirement |
| --- | --- | --- |
| `id` | String | Required. Unique, nonempty, and stable if the display name changes. |
| `name` | String | Required. Approved location name or verified junction label. |
| `type` | String | Required. Either `destination` or `junction`. |
| `routing_point` | String | Required. A description that identifies the exact point on the ground. |
| `source_coordinates` | Object | Contains the supplied numeric WGS 84 `latitude` and `longitude` in decimal degrees for each approved pin. |
| `coordinates` | Object | Required. Contains finite numeric `x` and `y` values in the dataset's projected coordinate reference system. |
| `source_ids` | Array of strings | Required and nonempty. References evidence for the routing point and coordinates. |

## Walkable Edges

Each edge represents one verified direction of outdoor pedestrian travel. Store an edge in each direction for a verified two-way connection.

| Field | Type | Requirement |
| --- | --- | --- |
| `from_node_id` | String | Required. References the starting node. |
| `to_node_id` | String | Required. References a different node at the end of the path. |
| `distance_m` | Number | Required. Positive, finite walking distance along the path in metres. |
| `access_notes` | String | Optional. Records a verified restriction relevant to the approved access scope or travel direction. |
| `source_ids` | Array of strings | Required and nonempty. References evidence for the connection, direction, and distance. |

## Coordinates

The source coordinates use WGS 84 (`EPSG:4326`). The graph uses WGS 84 / UTM zone 42N (`EPSG:32642`) in `metadata.coordinate_reference_system`. A one-time Transverse Mercator conversion using the fourth-order Krüger series stores easting as `x` and northing as `y`, rounded to the nearest millimetre. This is storage precision. The accuracy of the pins was not independently surveyed.

## Scaled Euclidean Heuristic

Let `d(u, v)` be Euclidean distance in metres between the stored projected coordinates and `c(u, v)` be the directed edge weight. A nonnegative scale `s` can be at most the minimum of 1 and all `c(u, v) / d(u, v)` values for edges with positive endpoint distance. For each edge, verify `s * d(u, v) <= c(u, v)`.

For this dataset, `metadata.heuristic_scale` is `0.985`. The limit calculated from the saved graph is approximately `0.985833415`. The heuristic `h(n, g) = s * d(n, g)` is zero at the goal. The triangle inequality and the edge bound give `h(u, g) <= c(u, v) + h(v, g)`. Summing this inequality along any route to the goal bounds the heuristic by the cost of that route. It is therefore consistent and admissible for the stored weights. Recalculate the scale bound whenever coordinates or edge weights change.

## Distance Units

Set `metadata.distance_unit` to `m`. Use a field measurement or a trace on an approved scaled map to measure the full walkable path between its routing points. Record the method and convert the source distance to metres before storage.

## Measurement Limitations

The supplied walking distances came from manual measurements in Google Maps satellite view. Pin placement, the traced path, map imagery, projection, and rounding can affect the comparison. The supplied records do not establish which factors caused the shortfalls.

| Connection | Projected distance from saved coordinates | Walking distance minus projected distance |
| --- | ---: | ---: |
| SMIU Main Building to Fountain Garden | 13.116 m | −0.186 m |
| Fountain Garden to Talpur House | 87.075 m | +18.855 m |
| Talpur House to IT Tower | 128.798 m | −1.508 m |

The scale applies to the heuristic only. The graph preserves the confirmed walking distances and original coordinates.

## Validation

1. Check required fields and types, finite coordinates, positive finite walking distances, and the declared coordinate reference system and distance unit.
2. Check unique node and source IDs, valid source references, and valid edge endpoints. Review repeated ordered endpoint pairs against the source to identify duplicate records and verify that each two-way connection has an edge in each direction.
3. Check each routing point and connection against its evidence and the approved outdoor pedestrian access scope. Verify the scaled distance bound for each edge and check consistency for every directed edge and destination goal.
4. Check reachability between approved destinations along directed edges. Review isolated nodes and unreachable destination pairs against the approved scope.
5. Mark missing evidence as `TODO(data)` in the documentation. Resolve it before publishing graph records that depend on it.

## Data Provenance

Set `metadata.sources` to an array of source records. Each source requires a unique nonempty string `id`, a string `reference` that identifies the map, survey, or walkthrough record, and a string `method` describing how the data was obtained. If coordinates were converted, document the original reference system and conversion in `method`.

1. Confirm the campus boundary and any outdoor pedestrian access restrictions with the project owner. Use a campus map, survey, or walkthrough record provided or approved by the project owner.
2. Identify the exact outdoor routing point for each approved destination and any junction needed for verified paths. Record each coordinate and its source.
3. Verify endpoints, allowed travel directions, and access restrictions for each walkable connection. Record its measured walking distance or trace the path on an approved scaled map.
4. Run the validation checks and review discrepancies with the project owner before treating the dataset as ready for graph creation.

## Missing Campus Inputs

| Input | Status |
| --- | --- |
| Campus-wide boundary and outdoor pedestrian access restrictions beyond the supplied network | `TODO(data)` |
| Independent survey or field measurements that could resolve the two shortfalls | `TODO(data)` |

The approved dataset covers the four confirmed pins and three outdoor connections.
