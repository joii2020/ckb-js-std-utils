import { hexFrom, bytesTo, Transaction, hashCkb, bytesFrom, WitnessArgs, } from "@ckb-ccc/core";
import { readFileSync } from "fs";
import {
  Resource,
  Verifier,
} from "ckb-testtool";

import { createJSScript, generateKey, signTx } from "./misc";

const SCRIPT_SECP256K1 = readFileSync("../../contracts/secp256k1-verify/dist/index.bc");
const SCRIPT_SECP256K1_C = readFileSync("../../deps/secp256k1_blake160_sighash_all");
const SECP256K1_DATA = readFileSync("../../deps/secp256k1_data");

test("c-secp256k1-success", () => {
  let [private_key, public_key] = generateKey();
  let pubkey_hash = bytesFrom(hashCkb(public_key)).slice(0, 20);

  // Generate tx
  const resource = Resource.default();
  const tx = Transaction.default();
  const secp256K1DataCell = resource.mockCellAsCellDep(
    hexFrom(SECP256K1_DATA),
  );
  tx.cellDeps.push(Resource.createCellDep(secp256K1DataCell, "code"));

  const lockScript = resource.deployCell(hexFrom(SCRIPT_SECP256K1_C), tx, false);
  lockScript.args = `0x${bytesTo(pubkey_hash, "hex")}`;

  // mock a input cell with the created script as lock script
  const inputCell = resource.mockCell(lockScript);

  // add input cell to the transaction
  tx.inputs.push(Resource.createCellInput(inputCell));
  // add output cell to the transaction
  tx.outputs.push(Resource.createCellOutput(lockScript));
  // add output data to the transaction
  tx.outputsData.push(hexFrom("0x"));
  tx.witnesses.push(hexFrom(WitnessArgs.from({
    lock: new Uint8Array(65),
  }).toBytes()));

  let signed_tx = signTx(private_key, tx, 0, 1);

  // verify the transaction
  const verifier = Verifier.from(resource, signed_tx);
  verifier.verifySuccess(true);
});

test("secp256k1-success", () => {
  let [private_key, public_key] = generateKey();
  let pubkey_hash = bytesFrom(hashCkb(public_key)).slice(0, 20);

  // Generate tx
  const resource = Resource.default();
  const tx = Transaction.default();
  const lockScript = createJSScript(
    resource,
    tx,
    hexFrom(SCRIPT_SECP256K1),
    `0x${bytesTo(pubkey_hash, "hex")}`,
  );

  // mock a input cell with the created script as lock script
  const inputCell = resource.mockCell(lockScript);

  // add input cell to the transaction
  tx.inputs.push(Resource.createCellInput(inputCell));
  // add output cell to the transaction
  tx.outputs.push(Resource.createCellOutput(lockScript));
  // add output data to the transaction
  tx.outputsData.push(hexFrom("0x"));
  tx.witnesses.push(hexFrom(WitnessArgs.from({
    lock: new Uint8Array(65),
  }).toBytes()));

  let signed_tx = signTx(private_key, tx, 0, 1);

  // verify the transaction
  const verifier = Verifier.from(resource, signed_tx);
  verifier.verifySuccess(true);
});
