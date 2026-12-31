# AVIX Data Distribution

The machine-readable knowledge base for **Arena of Valor**.

AVIX Data provides structured, localized, and reusable game data for developers and applications. This distribution contains the compiled datasets, assets, metadata, and schemas that downstream consumers can build upon.

Whether you're building a community wiki, a companion application, a game calculator, or an entirely different tool, AVIX Data aims to provide a structured foundation for your project.

## Overview

Unlike traditional game wikis that primarily present information as human-readable pages, AVIX Data focuses on making game information accessible to software.

The distribution is designed around three principles:

- **Structured:** Game information is organized into well-defined entities and relationships.
- **Predictable:** Datasets follow explicit output schemas and consistent data conventions.
- **Reusable:** Data is independent of any particular application, framework, or presentation layer.

AVIX Data is a data resource, not a ready-made wiki or application. How the information is presented and used is entirely up to downstream consumers.

## Distribution Structure

```text
distribution/
├── config.json
├── manifest.yaml
│
├── data/
│   ├── en/
│   └── vi/
│
├── assets/
│   ├── manifest.yaml
│   ├── arcanas/
│   ├── enchantments/
│   ├── equipments/
│   ├── heroes/
│   └── talents/
│
├── metadata/
│   └── stat-catalog.yaml
│
└── schema/
    └── output/
```

| Component       | Description                                              |
| --------------- | -------------------------------------------------------- |
| `data/`         | Compiled and localized game datasets.                    |
| `assets/`       | Game-related visual assets referenced by datasets.       |
| `metadata/`     | Supplementary information and reference catalogs.        |
| `schema/`       | JSON Schemas describing the distributed data structures. |
| `config.json`   | Distribution configuration and general settings.         |
| `manifest.yaml` | Distribution manifest describing available resources.    |

## Available Data

AVIX Data organizes game information into independent domains.

| Domain       | Description                                           |
| ------------ | ----------------------------------------------------- |
| Arcanas      | Arcana information and attributes.                    |
| Enchantments | Enchantment configurations and effects.               |
| Equipments   | Equipment information, attributes, and relationships. |
| Heroes       | Hero profiles, attributes, roles, lanes.              |
| Talents      | Talent information and effects.                       |

Each domain is distributed as a JSON dataset within the corresponding locale directory.

Additional domains may be introduced as the distribution evolves.

## Localization

Datasets are organized by locale:

```text
data/
├── en/
│   ├── arcanas.json
│   ├── enchantments.json
│   ├── equipments.json
│   ├── heroes.json
│   └── talents.json
│
└── vi/
    └── ...
```

Currently supported locales:

| Locale | Language   |
| ------ | ---------- |
| `en`   | English    |
| `vi`   | Vietnamese |

Entity identifiers are intended to remain consistent across locales. Localized properties, such as names and descriptions, may differ.

## Data Contracts

Predictable data structures are a core part of AVIX Data.

Distributed datasets follow explicit output contracts, documented through JSON Schemas.

These contracts describe:

- Entity properties and their data types.
- Required and optional properties.
- Enumerated values and constraints.
- Relationships and reference conventions.
- The expected structure of each dataset.

The schemas are intended to help downstream consumers understand and validate the data without depending on AVIX Data's internal implementation.

See the [`schema/`](schema/) directory for the available output schemas.

## Assets

The `assets/` directory contains visual resources associated with the distributed datasets.

Assets are organized by domain and referenced through paths in the corresponding data objects.

The asset manifest provides information about the available resources.

See [Assets](assets/README.md) for directory conventions, references, and additional details.

## Metadata

The `metadata/` directory contains supplementary information that helps interpret the distributed datasets.

For example, `stat-catalog.yaml` provides a reference catalog for game statistics, including their identifiers and associated metadata.

Metadata complements the datasets but does not replace their output schemas.

## Getting Started

You can consume AVIX Data directly from its distributed files.

For example, a JavaScript application can load a dataset:

```javascript
import fs from "node:fs";

const heroes = JSON.parse(
	fs.readFileSync("./distribution/data/en/heroes.json", "utf8"),
);

const hero = heroes.find((entry) => entry.id === "example_hero");
```

The example assumes the dataset is an array of objects and that the entity identifier is `id`. Refer to the actual output schema for the authoritative structure.

AVIX Data is not tied to a particular programming language or framework. Any environment capable of consuming JSON and accessing the distributed assets can use it.

## Versioning and Updates

The distribution may evolve as game information changes and new data becomes available.

Updates may include:

- New entities and datasets.
- Updated game information.
- Additional locales.
- New or updated assets.
- Changes to output schemas.

Consumers should review release notes and schema changes when updating their integrations.

## Data Availability

AVIX Data is community-maintained and may not cover every aspect of Arena of Valor.

Data completeness can vary between domains and locales. Some information may be unavailable, unverified, or subject to change.

The presence of a dataset does not necessarily imply that every entity or property is complete.
