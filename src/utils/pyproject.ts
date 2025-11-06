import * as fs from "node:fs";
import * as core from "@actions/core";
import * as toml from "smol-toml";

function getTyVersionFromAllDependencies(
  allDependencies: string[],
): string | undefined {
  const tyVersionDefinition = allDependencies.find((dep: string) =>
    dep.startsWith("ty"),
  );

  if (tyVersionDefinition) {
    const tyVersion = tyVersionDefinition
      .match(/^ty([^A-Z0-9._-]+.*)$/)?.[1]
      .trim();
    if (tyVersion?.startsWith("==")) {
      return tyVersion.slice(2);
    }
    core.info(`Found ty version in pyproject.toml: ${tyVersion}`);
    return tyVersion;
  }

  return undefined;
}

interface Pyproject {
  project?: {
    dependencies?: string[];
    "optional-dependencies"?: Record<string, string[]>;
  };
  "dependency-groups"?: Record<string, Array<string | object>>;
  tool?: {
    poetry?: {
      dependencies?: Record<string, string | object>;
      group?: Record<string, { dependencies: Record<string, string | object> }>;
    };
  };
}

function parsePyproject(pyprojectContent: string): string | undefined {
  const pyproject: Pyproject = toml.parse(pyprojectContent);
  const dependencies: string[] = pyproject?.project?.dependencies || [];
  const optionalDependencies: string[] = Object.values(
    pyproject?.project?.["optional-dependencies"] || {},
  ).flat();
  const devDependencies: string[] = Object.values(
    pyproject?.["dependency-groups"] || {},
  )
    .flat()
    .filter((item: string | object) => typeof item === "string");
  return (
    getTyVersionFromAllDependencies(
      dependencies.concat(optionalDependencies, devDependencies),
    ) || getTyVersionFromPoetryGroups(pyproject)
  );
}

function getTyVersionFromPoetryGroups(
  pyproject: Pyproject,
): string | undefined {
  // Special handling for Poetry until it supports PEP 735
  // See: <https://github.com/python-poetry/poetry/issues/9751>
  const poetry = pyproject?.tool?.poetry || {};
  const poetryGroups = Object.values(poetry.group || {});
  if (poetry.dependencies) {
    poetryGroups.unshift({ dependencies: poetry.dependencies });
  }
  return poetryGroups
    .flatMap((group) => Object.entries(group.dependencies))
    .map(([name, spec]) => {
      if (name === "ty" && typeof spec === "string") return spec;
      return undefined;
    })
    .find((version) => version !== undefined);
}

export function getTyVersionFromRequirementsFile(
  filePath: string,
): string | undefined {
  if (!fs.existsSync(filePath)) {
    core.warning(`Could not find file: ${filePath}`);
    return undefined;
  }
  const pyprojectContent = fs.readFileSync(filePath, "utf-8");
  if (filePath.endsWith(".txt")) {
    return getTyVersionFromAllDependencies(pyprojectContent.split("\n"));
  }
  try {
    return parsePyproject(pyprojectContent);
  } catch (err) {
    const message = (err as Error).message;
    core.warning(`Error while parsing ${filePath}: ${message}`);
    return undefined;
  }
}
