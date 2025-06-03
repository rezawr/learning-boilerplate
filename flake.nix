{
  inputs = {
    # util
    flake-utils.url = "github:numtide/flake-utils";
    treefmt-nix.url = "github:numtide/treefmt-nix";
    pre-commit-hooks.url = "github:cachix/pre-commit-hooks.nix";

    # registry
    nixpkgs.url = "nixpkgs/9418167277f665de6f4a29f414d438cf39c55b9e";
    nixpkgs-2305.url = "nixpkgs/nixos-23.05";
    nixpkgs-may-13-23.url = "nixpkgs/d485da9d0034a72ceb9679c2ab0156c073f66b82";
    nixpkgs-oct-09-23.url = "nixpkgs/22723a1d7deab53e5c1022906089e4247a5d3e77";
    nixpkgs-oct-19-23.url = "nixpkgs/12bdeb01ff9e2d3917e6a44037ed7df6e6c3df9d";
    nixpkgs-jan-17-24.url = "nixpkgs/c3e128f3c0ecc1fb04aef9f72b3dcc2f6cecf370";
    atomipkgs.url = "github:kirinnee/test-nix-repo/v23.0.1";
  };
  outputs =
    { self

      # utils
    , flake-utils
    , treefmt-nix
    , pre-commit-hooks

      # registries
    , atomipkgs
    , nixpkgs
    , nixpkgs-2305
    , nixpkgs-may-13-23
    , nixpkgs-oct-09-23
    , nixpkgs-oct-19-23
    , nixpkgs-jan-17-24
    } @inputs:
    flake-utils.lib.eachDefaultSystem
      (system:
      let
        pkgs = nixpkgs.legacyPackages.${system};
        pkgs-2305 = nixpkgs-2305.legacyPackages.${system};
        pkgs-may-13-23 = nixpkgs-may-13-23.legacyPackages.${system};
        pkgs-oct-09-23 = nixpkgs-oct-09-23.legacyPackages.${system};
        pkgs-oct-19-23 = nixpkgs-oct-19-23.legacyPackages.${system};
        pkgs-jan-17-24 = nixpkgs-jan-17-24.legacyPackages.${system};
        atomi = atomipkgs.packages.${system};
        pre-commit-lib = pre-commit-hooks.lib.${system};
      in
      let
        out = rec {
          pre-commit = import ./nix/pre-commit.nix {
            inherit pre-commit-lib formatter packages;
          };
          formatter = import ./nix/fmt.nix {
            inherit treefmt-nix pkgs;
          };
          packages = import ./nix/packages.nix {
            inherit pkgs atomi pkgs-2305 pkgs-may-13-23 pkgs-oct-09-23 pkgs-oct-19-23 pkgs-jan-17-24;
          };
          env = import ./nix/env.nix {
            inherit pkgs packages;
          };
          devShells = import ./nix/shells.nix {
            inherit pkgs env packages;
            addShellHook = checks.pre-commit-check.shellHook;
          };
          checks = {
            pre-commit-check = pre-commit;
            format = formatter;
          };
        };
      in
      with out;
      {
        inherit checks formatter packages devShells;
      }
      );
}
