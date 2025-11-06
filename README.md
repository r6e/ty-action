# ty-action

A GitHub Action to run [ty](https://github.com/astral-sh/ty).

This action is commonly used as a pass/fail test to ensure your repository stays
well-typed, abiding the [rules](https://docs.astral.sh/ty/rules/) specified in your
configuration. Though it runs `ty check` by default, the action can do
anything `ty` can (ex, fix).

## Attribution and Maintenance Notice

This action is a modified version of [ruff-action](https://github.com/astral-sh/ruff-action), with some significant changes to make it run `ty` instead. This is because the application interfaces are very similar, and ruff-action is already very good. If/when Astral releases their own `ty-action`, I fully intend to abandon this project and start using theirs. This project is only a stop-gap until that exists.

## Contents

- [ty-action](#ty-action)
  - [Attribution and Maintenance Notice](#attribution-and-maintenance-notice)
  - [Contents](#contents)
  - [Usage](#usage)
    - [Basic](#basic)
    - [Specify a different source directory](#specify-a-different-source-directory)
    - [Specify multiple files](#specify-multiple-files)
    - [Use to install ty](#use-to-install-ty)
    - [Install specific versions](#install-specific-versions)
      - [Install the latest version](#install-the-latest-version)
      - [Install a specific version](#install-a-specific-version)
      - [Install a version by supplying a semver range or pep440 specifier](#install-a-version-by-supplying-a-semver-range-or-pep440-specifier)
      - [Install a version from a specified version file](#install-a-version-from-a-specified-version-file)
    - [Validate checksum](#validate-checksum)
    - [GitHub authentication token](#github-authentication-token)
  - [Outputs](#outputs)

## Usage

| Input          | Description                                                                                                                                | Default            |
|----------------|--------------------------------------------------------------------------------------------------------------------------------------------|--------------------|
| `version`      | The version of Ty to install. See [Install specific versions](#install-specific-versions)                                                | `latest`           |
| `version-file` | The file to read the version from. See [Install a version from a specified version file](#install-a-version-from-a-specified-version-file) | None               |
| `args`         | The arguments to pass to the `ty` command. See [Configuring Ty]                                                                        | `check`            |
| `src`          | The directory or single files to run `ty` on.                                                                                            | [github.workspace] |
| `checksum`     | The sha256 checksum of the downloaded executable.                                                                                          | None               |
| `github-token` | The GitHub token to use for authentication.                                                                                                | `GITHUB_TOKEN`     |

### Basic

```yaml
- uses: r6e/ty-action@v3
```

### Specify a different source directory

```yaml
- uses: r6e/ty-action@v3
  with:
    src: "./src"
```

### Specify multiple files

```yaml
- uses: r6e/ty-action@v3
  with:
    src: >-
      path/to/file1.py
      path/to/file2.py
```

### Use to install ty

This action adds ty to the PATH, so you can use it in subsequent steps.

```yaml
- uses: r6e/ty-action@v3
- run: ty check --fix
```

By default, this action runs `ty check` after installation.
If you do not want to run any `ty` command but only install it,
you can use the `args` input to overwrite the default value (`check`):

```yaml
- name: Install ty without running check or format
  uses: r6e/ty-action@v3
  with:
    args: "--version"
```

### Install specific versions

By default this action looks for a pyproject.toml file in the root of the repository to determine
the ty version to install. If no pyproject.toml file is found, or no ty version is defined in
`project.dependencies`, `project.optional-dependencies`, or `dependency-groups`,
the latest version is installed.

> [!NOTE]
> This action does only support ty versions v0.0.1a20 and above.

#### Install the latest version

```yaml
- name: Install the latest version of ty
  uses: r6e/ty-action@v3
  with:
    version: "latest"
```

#### Install a specific version

```yaml
- name: Install a specific version of ty
  uses: r6e/ty-action@v3
  with:
    version: "0.0.1a23"
```

#### Install a version by supplying a semver range or pep440 specifier

You can specify a [semver range](https://github.com/npm/node-semver?tab=readme-ov-file#ranges)
or [pep440 specifier](https://peps.python.org/pep-0440/#version-specifiers)
to install the latest version that satisfies the range.

```yaml
- name: Install a semver range of ty
  uses: r6e/ty-action@v3
  with:
    version: ">=0.0.1a20"
```

```yaml
- name: Pinning a minor version of ty
  uses: r6e/ty-action@v3
  with:
    version: "0.4.x"
```

```yaml
- name: Install a pep440-specifier-satisfying version of ty
  uses: r6e/ty-action@v3
  with:
    version: ">=0.0.1,<0.0.2"
```

#### Install a version from a specified version file

You can specify a file to read the version from.
Currently `pyproject.toml` and `requirements.txt` are supported.

```yaml
- name: Install a version from a specified version file
  uses: r6e/ty-action@v3
  with:
    version-file: "my-path/to/pyproject.toml-or-requirements.txt"
```

### Validate checksum

You can specify a checksum to validate the downloaded executable. Checksums up to the default version
are automatically verified by this action. The sha256 hashes can be found on the
[releases page](https://github.com/astral-sh/ty/releases) of the ty repo.

```yaml
- name: Install a specific version and validate the checksum
  uses: r6e/ty-action@v3
  with:
    version: "0.0.1a25"
    checksum: "d9a229c06fa5e57dacd5c336c069ac6565e0ba5733206fabc00b33bc2eb1e364"
```

### GitHub authentication token

This action uses the GitHub API to fetch the ty release artifacts. To avoid hitting the GitHub API
rate limit too quickly, an authentication token can be provided via the `github-token` input. By
default, the `GITHUB_TOKEN` secret is used, which is automatically provided by GitHub Actions.

If the default
[permissions for the GitHub token](https://docs.github.com/en/actions/security-for-github-actions/security-guides/automatic-token-authentication#permissions-for-the-github_token)
are not sufficient, you can provide a custom GitHub token with the necessary permissions.

```yaml
- name: Install the latest version of ty with a custom GitHub token
  uses: r6e/ty-action@v3
  with:
    github-token: ${{ secrets.CUSTOM_GITHUB_TOKEN }}
```

## Outputs

| Output         | Description                             |
|----------------|-----------------------------------------|
| `ty-version` | The version of Ty that was installed. |


<div align="center">
  <a target="_blank" href="https://astral.sh" style="background:none">
    <img src="https://raw.githubusercontent.com/astral-sh/uv/main/assets/svg/Astral.svg" alt="Made by Astral">
  </a>
</div>

[Configuring Ty]: https://github.com/astral-sh/ty/blob/main/docs/configuration.md
[github.workspace]: https://docs.github.com/en/actions/reference/context-and-expression-syntax-for-github-actions#github-context
