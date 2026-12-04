const { TableClient } = require("@azure/data-tables");

module.exports = async function (context, req) {
  try {
    const tableClient = TableClient.fromConnectionString(
      process.env.STORAGE_CONNECTION_STRING,
      "VisitorCounter"
    );

    let count = 1;
    try {
      const entity = await tableClient.getEntity("visitor", "site-views");
      count = (Number(entity.count) || 0) + 1;
    } catch (err) {
      if (err.statusCode !== 404) {
        throw err;
      }
    }

    await tableClient.upsertEntity(
      {
        partitionKey: "visitor",
        rowKey: "site-views",
        count: count
      },
      "Replace"
    );

    context.res = {
      status: 200,
      headers: { "Content-Type": "application/json" },
      body: { count: count }
    };
  } catch (error) {
    context.log.error("Table Storage error:", error.message);
    context.res = {
      status: 500,
      headers: { "Content-Type": "application/json" },
      body: { error: "Failed to update visitor count" }
    };
  }
};
