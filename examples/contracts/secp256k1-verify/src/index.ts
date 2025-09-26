import * as bindings from "@ckb-js-std/bindings";
import { HighLevel, log, hashCkb, bytesEq } from "@ckb-js-std/core";
import { generateSignAll } from "@ckb-js-std/utils";

// https://github.com/nervosnetwork/ckb-system-scripts/blob/master/c/secp256k1_blake160_sighash_all.c

function main() {
  log.setLevel(log.LogLevel.Debug);
  let args = new Uint8Array(HighLevel.loadScript().args.slice(35));
  if (args.length != 20) {
    console.log(`Public Key Hash length failed, need: 20, actual: ${args.length}`);
    return -1; // ERROR_ARGUMENTS_LEN
  }
  console.log(`Pubkey Hash: 0x${bindings.hex.encode(args.buffer)}`);

  let sign_msg = generateSignAll();
  console.log(`Sign Message: 0x${bindings.hex.encode(sign_msg)}`);

  let sign = new Uint8Array(
    HighLevel.loadWitnessArgs(0, bindings.SOURCE_GROUP_INPUT).lock ?? new ArrayBuffer(0));
  console.log(`SignData: 0x${bindings.hex.encode(sign.buffer)}`)
  if (sign.length != 65) {
    console.log(`Signature data length failed, need: 65, actual: ${args.length}`);
    return -1; // ERROR_ARGUMENTS_LEN
  }
  let recoveryId = sign[64];


  let pubkey = bindings.secp256k1.recover(sign.slice(0, 64).buffer, recoveryId, sign_msg);
  console.log(`recover PublicKey: 0x${bindings.hex.encode(pubkey)}`);
  let pubkey_s = bindings.secp256k1.serializePubkey(pubkey, true);

  console.log(`PublicKey1: 0x${bindings.hex.encode(pubkey_s)}`);

  let pubkey_hash = hashCkb(pubkey_s);
  console.log(`PublicKey Hash: 0x${bindings.hex.encode(pubkey_hash)}`);
  if (!bytesEq(pubkey_hash.slice(0, 20), args.buffer)) {
    return -31; // ERROR_PUBKEY_BLAKE160_HASH
  }
  return 0;
}

bindings.exit(main());
