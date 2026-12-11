const { requestWithRetry } = require("./httpRetry");

const JUPITER_API = "https://api.jup.ag/swap/v1";

async function getSwapTransaction(quoteResponse, userPublicKey) {
  const { data } = await requestWithRetry({
    method: "post",
    url: `${JUPITER_API}/swap`,
    data: {
      quoteResponse,
      userPublicKey,
      wrapAndUnwrapSol: true,
      dynamicComputeUnitLimit: true,
    },
  });

  return data;
}

module.exports = {
  getSwapTransaction,
};
