import { Turnkey } from "@turnkey/sdk-server";
import * as path from "path";
import * as dotenv from "dotenv";
// Load environment variables from .env.local

dotenv.config({path: path.resolve(process.cwd(), ".env")})
import { serializeTransaction, parseEther, parseGwei, createWalletClient, createPublicClient, http } from 'viem';
import { sepolia } from 'viem/chains'
import { INFURA_URL } from "./config";


//TK client

const turnkeyClient = new Turnkey({
  apiBaseUrl: "https://api.turnkey.com",
  apiPublicKey: process.env.API_PUBLIC_KEY!,
  apiPrivateKey: process.env.API_PRIVATE_KEY!,
  defaultOrganizationId: process.env.ORGANIZATION_ID!,
 
});

//Viem clients
const httpClient = createPublicClient ({
    chain: sepolia,
    transport: http(INFURA_URL)
})

const walletClient = createWalletClient ({
    chain: sepolia,
    transport: http(INFURA_URL)
})
//
async function createAndSignTx () {

//viem create unsigned transaction
const unsignedTx = serializeTransaction ({
  to: '0x7943Ee77AcB2F2E0fD7b2c0cD57b75f7ce3DaB35',
  value: parseEther('0.6'),
  maxFeePerGas: parseGwei('20'),
  maxPriorityFeePerGas: parseGwei('2'),
  gas: 21000n,
  nonce: await httpClient.getTransactionCount({ address: '0x436617BEF69dfFFd6d930c0cbC8ad47340E3C778'}),
  chainId: 11155111, // Sepolia
  type: 'eip1559',
});

console.log(`Unsigned tx generated with Viem: ${unsignedTx}`); 
//console.log(unsignedTx)

//sign transaction with turnkey
const signedTx = await turnkeyClient.apiClient().signTransaction({
  signWith: "0x436617BEF69dfFFd6d930c0cbC8ad47340E3C778",
  unsignedTransaction: unsignedTx, //see serialize tx script in Viem 
  type: "TRANSACTION_TYPE_ETHEREUM" // type field
});
//console.log(signedTx)
console.log(`Signed raw tx with Turnkey: 0x${signedTx.signedTransaction}`)
const rawTx = `${signedTx.signedTransaction}`
//console.log(rawTx)
return rawTx
}


createAndSignTx ()

// send raw tx with viem wallet client

async function sendRawTX () {
  const rawTx = await createAndSignTx()
  const hash = await walletClient.sendRawTransaction({ serializedTransaction: `0x${rawTx}`,}) 
  console.log(`Transaction is being mined...
Transcation mined at: https://sepolia.etherscan.io/tx/${hash}`)

}

sendRawTX ()


