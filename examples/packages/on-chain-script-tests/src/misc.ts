import { Resource, DEFAULT_SCRIPT_ALWAYS_SUCCESS } from "ckb-testtool";
import { hashCkb, HasherCkb, hexFrom, Hex, Transaction, Script, bytesConcat, numBeToBytes, WitnessArgs, numToBytes, bytesFrom } from "@ckb-ccc/core";
import { readFileSync } from "fs";
import { secp256k1 } from "@noble/curves/secp256k1";

export const CKB_JS_VM_SCRIPT = readFileSync(
  "../../node_modules/ckb-testtool/src/unittest/defaultScript/ckb-js-vm",
);

export const SCRIPT_ALWAYS_SUCCESS = readFileSync(
  DEFAULT_SCRIPT_ALWAYS_SUCCESS,
);

export function createJSScript(
  resource: Resource,
  tx: Transaction,
  jsCode: Hex,
  args: Hex,
): Script {
  const lockScript = resource.deployCell(hexFrom(CKB_JS_VM_SCRIPT), tx, false);

  const cell = resource.mockCell(
    resource.createScriptUnused(),
    undefined,
    jsCode,
  );
  tx.cellDeps.push(resource.createCellDep(cell, "code"));

  let code_hash = hashCkb(jsCode);
  lockScript.args = hexFrom(
    "0x0000" + code_hash.slice(2) + "04" + args.slice(2),
  );

  return lockScript;
}

export function createScript(
  resource: Resource,
  tx: Transaction,
  scriptBin: Hex,
  args: Hex,
): Script {
  const lockScript = resource.deployCell(scriptBin, tx, false);
  lockScript.args = args;
  return lockScript;
}

export function generateKey(): [Uint8Array, Uint8Array] {

  const { secretKey, publicKey } = secp256k1.keygen();
  return [secretKey, publicKey];
}

export function sign(key: Uint8Array, msg: Uint8Array): Uint8Array {
  const sign = secp256k1.sign(msg, key);
  const { r, s, recovery } = sign;

  return bytesConcat(
    numBeToBytes(r, 32),
    numBeToBytes(s, 32),
    numBeToBytes(recovery, 1),
  );
}

export function signTx(key: Uint8Array, tx: Transaction, begin_index: number, len: number): Transaction {
  let witnesses: Hex[] = [];
  for (let index = 0; index < tx.inputs.length; index++) {
    if (index == begin_index) {
      let hasher = new HasherCkb();
      hasher.update(tx.hash());
      let witness = WitnessArgs.fromBytes(tx.witnesses[index]);
      let zero_lock = new Uint8Array(65);
      witness.lock = hexFrom(zero_lock);

      let witness_for_digest = witness.toBytes();
      hasher.update(numToBytes(witness_for_digest.length, 8));
      hasher.update(witness_for_digest);
      for (let n = index + 1; n < index + n; n++) {
        let witness = tx.witnesses[n];
        hasher.update(numToBytes(witness.length));
        hasher.update(witness);
      }

      let msg = hasher.digest();
      let sign_data = sign(key, bytesFrom(msg));
      witness.lock = hexFrom(sign_data);
      witnesses.push(hexFrom(witness.toBytes()));
    }
    else {
      witnesses.push(tx.witnesses[index]);
    }
  }
  for (let index = witnesses.length; index < tx.witnesses.length; index++) {
    witnesses.push(tx.witnesses[index]);
  }

  tx.witnesses = witnesses;

  return tx;
}
