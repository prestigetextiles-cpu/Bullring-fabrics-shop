Encrypted backup (AES-256) of the store's Costco/Veeqo automation scripts and data. Not part of the theme.
Restore after a container reset:
 1. Read the key from the Shopify shop metafield costco_auto.backup_key and save it as <scratchpad>/.bkey
 2. git fetch origin claude/brave-gates-h5qzu2
    git show origin/claude/brave-gates-h5qzu2:.automation-backup/costco.tar.gz.enc > /tmp/costco.enc
    openssl enc -d -aes-256-cbc -pbkdf2 -in /tmp/costco.enc -pass file:<scratchpad>/.bkey | tar xzf - -C <scratchpad>
