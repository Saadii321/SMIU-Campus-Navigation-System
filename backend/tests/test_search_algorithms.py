"""Phase 3 search checks against the approved graph and synthetic fixtures."""

import math
import unittest
from itertools import permutations
from pathlib import Path
from unittest.mock import patch

from backend.app.algorithms.astar import astar
from backend.app.algorithms.bfs import bfs
from backend.app.algorithms.dfs import dfs
from backend.app.core.problem import CampusRoutingProblem


SEARCHES = (("BFS", bfs), ("DFS", dfs), ("A*", astar))
CAMPUS_CHAIN = ("smiu-main-building", "fountain-garden", "talpur-house", "it-tower")
CAMPUS_DISTANCES = (12.93, 105.93, 127.29)
FIXTURES = Path(__file__).with_name("fixtures")


class CampusSearchTests(unittest.TestCase):
    def test_all_twelve_distinct_campus_pairs(self):
        for start, goal in permutations(CAMPUS_CHAIN, 2):
            first, last = sorted((CAMPUS_CHAIN.index(start), CAMPUS_CHAIN.index(goal)))
            expected_route = CAMPUS_CHAIN[first:last + 1]
            if expected_route[0] != start:
                expected_route = expected_route[::-1]
            distance = math.fsum(CAMPUS_DISTANCES[first:last])
            problem = CampusRoutingProblem(start, goal)

            for name, search in SEARCHES:
                with self.subTest(algorithm=name, start=start, goal=goal):
                    result = search(problem)
                    self.assertEqual(result.algorithm, name)
                    self.assertTrue(result.found)
                    self.assertEqual(result.route, expected_route)
                    self.assertEqual(result.hop_count, last - first)
                    self.assertAlmostEqual(result.distance_m, distance)
                    self.assertEqual(result.exploration_order[-1], goal)
                    self.assertEqual(result.nodes_expanded, len(result.exploration_order) - 1)
                    self.assertEqual(len(set(result.visited_nodes)), len(result.visited_nodes))
                    self.assertTrue(set(result.exploration_order) <= set(result.visited_nodes))
                    for source, target in zip(result.route, result.route[1:]):
                        self.assertIn(target, problem.actions(source))

    def test_same_start_and_goal(self):
        for node in CAMPUS_CHAIN:
            problem = CampusRoutingProblem(node, node)
            for name, search in SEARCHES:
                with self.subTest(algorithm=name, node=node):
                    result = search(problem)
                    self.assertTrue(result.found)
                    self.assertEqual(result.route, (node,))
                    self.assertEqual(result.visited_nodes, (node,))
                    self.assertEqual(result.exploration_order, (node,))
                    self.assertEqual(result.nodes_expanded, 0)
                    self.assertEqual(result.hop_count, 0)
                    self.assertEqual(result.distance_m, 0.0)

    def test_invalid_start_and_goal_ids(self):
        for start, goal in (("unknown", CAMPUS_CHAIN[-1]), (CAMPUS_CHAIN[0], "unknown")):
            with self.subTest(start=start, goal=goal):
                with self.assertRaisesRegex(ValueError, "Unknown campus node"):
                    CampusRoutingProblem(start, goal)


class SyntheticSearchTests(unittest.TestCase):
    def test_bfs_minimizes_hops_and_astar_minimizes_distance(self):
        problem = CampusRoutingProblem("s", "g", FIXTURES / "weighted_alternatives.json")
        fewest_hops = bfs(problem)
        shortest_walk = astar(problem)
        self.assertEqual(
            (fewest_hops.route, fewest_hops.hop_count, fewest_hops.distance_m),
            (("s", "a", "g"), 2, 12.0),
        )
        self.assertEqual(
            (shortest_walk.route, shortest_walk.hop_count, shortest_walk.distance_m),
            (("s", "b", "c", "g"), 3, 3.0),
        )

    def test_discovery_exploration_and_expansion_metrics(self):
        problem = CampusRoutingProblem("s", "g", FIXTURES / "weighted_alternatives.json")
        expected = {
            "BFS": (("s", "a", "b", "g", "c"), ("s", "a", "b", "g"), 3),
            "DFS": (("s", "a", "g"), ("s", "a", "g"), 2),
            "A*": (("s", "a", "b", "c", "g"), ("s", "b", "c", "g"), 3),
        }

        for name, search in SEARCHES:
            with self.subTest(algorithm=name):
                result = search(problem)
                self.assertEqual(
                    (result.visited_nodes, result.exploration_order, result.nodes_expanded),
                    expected[name],
                )

    def test_unreachable_destination_with_cycle(self):
        problem = CampusRoutingProblem("s", "g", FIXTURES / "cyclic_disconnected.json")
        orders = {
            "BFS": ("s", "a-far", "b-near", "c-near", "x"),
            "DFS": ("s", "a-far", "b-near", "x", "c-near"),
            "A*": ("s", "b-near", "c-near", "a-far", "x"),
        }
        for name, search in SEARCHES:
            with self.subTest(algorithm=name):
                result = search(problem)
                self.assertFalse(result.found)
                self.assertEqual(result.route, ())
                self.assertIsNone(result.hop_count)
                self.assertIsNone(result.distance_m)
                self.assertEqual(result.exploration_order, orders[name])
                self.assertEqual(result.nodes_expanded, len(orders[name]))
                self.assertCountEqual(result.visited_nodes, orders[name])

    def test_astar_replaces_a_costlier_predecessor_and_keeps_equal_cost_parent(self):
        problem = CampusRoutingProblem("s", "x", FIXTURES / "cyclic_disconnected.json")
        result = astar(problem)
        self.assertEqual(result.route, ("s", "b-near", "x"))
        self.assertEqual(result.distance_m, 3.0)
        self.assertEqual(result.visited_nodes.count("x"), 1)
        self.assertEqual(result.exploration_order.count("x"), 1)

    def test_elapsed_seconds_with_controlled_clock(self):
        problem = CampusRoutingProblem("s", "g", FIXTURES / "weighted_alternatives.json")
        for name, search in SEARCHES:
            with self.subTest(algorithm=name):
                with (
                    patch(f"{search.__module__}.perf_counter", return_value=10.0),
                    patch("backend.app.algorithms.result.perf_counter", return_value=10.25),
                ):
                    result = search(problem)
                self.assertEqual(result.elapsed_seconds, 0.25)


if __name__ == "__main__":
    unittest.main()
