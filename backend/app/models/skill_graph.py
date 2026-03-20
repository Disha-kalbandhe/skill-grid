from __future__ import annotations

from collections import deque
from typing import Any

import networkx as nx

from app.models.schemas import Priority, SkillGap


SKILL_DEPENDENCIES: dict[str, list[str]] = {
    "machine learning": ["python", "statistics", "linear algebra"],
    "deep learning": ["machine learning", "python"],
    "natural language processing": ["machine learning", "python"],
    "react": ["html", "css", "javascript"],
    "next.js": ["react", "javascript"],
    "typescript": ["javascript"],
    "data analysis": ["sql", "statistics", "python"],
    "data visualization": ["data analysis"],
    "data engineering": ["sql", "python"],
    "api development": ["python", "http"],
    "fastapi": ["python", "api development"],
    "docker": ["linux", "networking"],
    "kubernetes": ["docker"],
    "cloud architecture": ["networking", "linux"],
}


def _normalize_skill_name(name: str) -> str:
    return " ".join(name.strip().lower().split())


def _priority_rank(priority: Any) -> int:
    normalized = str(priority).lower()
    if normalized in {Priority.HIGH.value, "priority.high"}:
        return 0
    if normalized in {Priority.MEDIUM.value, "priority.medium"}:
        return 1
    return 2


def build_skill_graph(skill_gaps: list[SkillGap]) -> nx.DiGraph:
    graph = nx.DiGraph()

    normalized_to_original: dict[str, str] = {}
    for gap in skill_gaps:
        skill_name = gap.skill.name.strip()
        if not skill_name:
            continue

        normalized = _normalize_skill_name(skill_name)
        normalized_to_original[normalized] = skill_name

        graph.add_node(
            skill_name,
            gap_score=float(gap.gap_score),
            priority=str(gap.priority).lower(),
        )

    for skill, prerequisites in SKILL_DEPENDENCIES.items():
        skill_normalized = _normalize_skill_name(skill)
        if skill_normalized not in normalized_to_original:
            continue

        dependent_node = normalized_to_original[skill_normalized]
        for prerequisite in prerequisites:
            prerequisite_normalized = _normalize_skill_name(prerequisite)
            if prerequisite_normalized not in normalized_to_original:
                continue

            prerequisite_node = normalized_to_original[prerequisite_normalized]
            graph.add_edge(prerequisite_node, dependent_node)

    return graph


def get_topological_learning_order(graph: nx.DiGraph, skill_gaps: list[SkillGap]) -> list[str]:
    if graph.number_of_nodes() == 0:
        return []

    gap_lookup = {gap.skill.name: gap for gap in skill_gaps}
    in_degree = {node: graph.in_degree(node) for node in graph.nodes}

    ready = [node for node, degree in in_degree.items() if degree == 0]
    ready.sort(
        key=lambda node: (
            _priority_rank(gap_lookup.get(node).priority if gap_lookup.get(node) else "low"),
            -float(gap_lookup.get(node).gap_score if gap_lookup.get(node) else 0.0),
            node,
        )
    )

    queue = deque(ready)
    ordered: list[str] = []

    while queue:
        node = queue.popleft()
        ordered.append(node)

        unlocked: list[str] = []
        for neighbor in graph.successors(node):
            in_degree[neighbor] -= 1
            if in_degree[neighbor] == 0:
                unlocked.append(neighbor)

        unlocked.sort(
            key=lambda skill: (
                _priority_rank(gap_lookup.get(skill).priority if gap_lookup.get(skill) else "low"),
                -float(gap_lookup.get(skill).gap_score if gap_lookup.get(skill) else 0.0),
                skill,
            )
        )
        queue.extend(unlocked)

    # If cycles exist, append remaining nodes by priority/gap_score to keep output usable.
    if len(ordered) < graph.number_of_nodes():
        remaining = [node for node in graph.nodes if node not in ordered]
        remaining.sort(
            key=lambda skill: (
                _priority_rank(gap_lookup.get(skill).priority if gap_lookup.get(skill) else "low"),
                -float(gap_lookup.get(skill).gap_score if gap_lookup.get(skill) else 0.0),
                skill,
            )
        )
        ordered.extend(remaining)

    return ordered


def get_critical_path(graph: nx.DiGraph) -> list[str]:
    if graph.number_of_nodes() == 0:
        return []

    if nx.is_directed_acyclic_graph(graph):
        return nx.dag_longest_path(graph)

    # Fall back to longest path in DAG condensation when cycles are present.
    condensed = nx.condensation(graph)
    longest_scc_path = nx.dag_longest_path(condensed)

    critical_nodes: list[str] = []
    for scc_id in longest_scc_path:
        members = sorted(condensed.nodes[scc_id].get("members", []))
        critical_nodes.extend(members)

    return critical_nodes
