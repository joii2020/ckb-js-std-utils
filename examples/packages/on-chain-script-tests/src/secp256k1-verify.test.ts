import { hexFrom, bytesTo, Transaction, hashCkb, bytesFrom, } from "@ckb-ccc/core";
import { secp256k1 } from "@noble/curves/secp256k1";
import { } from "@noble/curves/abstract/utils"
import { readFileSync } from "fs";
import {
  Resource,
  Verifier,
} from "ckb-testtool";

import { createJSScript } from "./misc";

const SCRIPT_SECP256K1 = readFileSync("../../contracts/secp256k1-verify/dist/index.bc");

test("secp256k1 verify success", () => {
  let private_key = secp256k1.utils.randomSecretKey();
  let public_key = secp256k1.getPublicKey(private_key);
  let pubkey_hash = bytesFrom(hashCkb(public_key)).slice(0, 20);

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

  let tx_hash = tx.hash();
  console.log(`== tx hash: ${tx_hash}`);

  // verify the transaction
  const verifier = Verifier.from(resource, tx);
  verifier.verifySuccess(true);
});
