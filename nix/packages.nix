{ pkgs, atomi, pkgs-2305, pkgs-may-13-23, pkgs-oct-09-23, pkgs-oct-19-23, pkgs-jan-17-24 }:
let
  all = {
    atomipkgs = (
      with atomi;
      {
        inherit
          infisical
          pls
          mirrord
          sg;
      }
    );
    nix-2305 = (
      with pkgs-2305;
      {
        inherit
          k3d;
      }
    );
    may-13-23 = (
      with pkgs-may-13-23;
      {
        inherit
          tilt;
      }
    );

    oct-09-23 = (
      with pkgs-oct-09-23;
      {
        inherit
          coreutils
          findutils
          sd
          bash
          git
          yq-go
          jq
          wrangler
          gomplate


          # lint
          treefmt
          helm-docs
          gitlint
          hadolint
          shellcheck

          #infra
          kubectl
          docker;
        helm = kubernetes-helm;
      }
    );
    oct-19-23 = (
      with pkgs-oct-19-23;
      {
        inherit
          doppler;
      }
    );
    jan-17-24 = (
      with pkgs-jan-17-24;
      {
        eslint = nodePackages_latest.eslint;
        npm = nodePackages.npm;
        pnpm = nodePackages.pnpm;
        node = nodejs_20;
      }
    );
  };
in
with all;
atomipkgs //
nix-2305 //
may-13-23 //
oct-09-23 //
oct-19-23 //
jan-17-24
