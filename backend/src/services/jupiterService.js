const { requestWithRetry } = require("./httpRetry");

const JUPITER_API = "https://api.jup.ag/swap/v1";

async function getQuote(inputMint, outputMint, amount, slippageBps = 50) {
  if (inputMint === outputMint) {
    throw new Error(
      "Jupiter quote request invalid: inputMint and outputMint cannot be equal",
    );
  }

  const { data } = await requestWithRetry({
    method: "get",
    url: `${JUPITER_API}/quote`,
    params: {
      inputMint,
      outputMint,
      amount,
      slippageBps,
    },
  });

  return data;
}

module.exports = {
  getQuote,
};
