{ pkgs, packages, env, addShellHook }:

with env;
{
  default = pkgs.mkShell {
    buildInputs = system ++ main ++ dev ++ infra ++ lint;
    shellHook = ''
      ${addShellHook}
    '';
  };
  ci = pkgs.mkShell {
    buildInputs = system ++ main ++ lint ++ ci;
    shellHook = ''
      ${addShellHook}
    '';
  };
  cd = pkgs.mkShell {
    buildInputs = system ++ lint ++ ci;
    shellHook = ''
      ${addShellHook}
    '';
  };
}
