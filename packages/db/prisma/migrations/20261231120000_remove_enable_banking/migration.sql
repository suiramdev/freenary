-- Remove Enable Banking rows: the provider is gone, so its connections can
-- no longer sync. Deleting a bank_connection cascades to its accounts,
-- transactions, holdings and balances; each owner reconnects through Powens.
DELETE FROM "bank_connection" WHERE "provider" = 'enable-banking';
DELETE FROM "bank_provider_user" WHERE "provider" = 'enable-banking';
