import * as bindings from "@ckb-js-std/bindings";
import { HighLevel, log } from "@ckb-js-std/core";

// https://github.com/nervosnetwork/ckb-system-scripts/blob/master/c/secp256k1_blake160_sighash_all.c

function main() {
  log.setLevel(log.LogLevel.Debug);
  let args = new Uint8Array(HighLevel.loadScript().args.slice(35));
  if (args.length != 20) {
    console.log(`Public Key Hash length failed, need: 20, actual: ${args.length}`);
    return -1; // ERROR_ARGUMENTS_LEN
  }

  console.log(`Args: ${new Uint8Array(args)}`);

  return 0;
}

bindings.exit(main());
