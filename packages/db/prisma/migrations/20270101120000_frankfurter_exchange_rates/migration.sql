-- Rates now come from Frankfurter: drop the European Central Bank rates so the
-- next refresh downloads the whole span again, including the currencies the bank
-- did not publish.
DELETE FROM "exchange_rate";
