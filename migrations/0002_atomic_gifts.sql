-- The database performs resource transfers atomically on gift INSERT.
-- A client cannot spend the same stock twice through concurrent requests.
CREATE TRIGGER IF NOT EXISTS gifts_transfer BEFORE INSERT ON gifts
BEGIN
  SELECT CASE WHEN NOT EXISTS (
    SELECT 1 FROM friends
    WHERE status='accepted' AND user_a=MIN(NEW.sender,NEW.receiver) AND user_b=MAX(NEW.sender,NEW.receiver)
  ) THEN RAISE(ABORT,'not friends') END;
  SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM saves WHERE user_id=NEW.receiver)
    THEN RAISE(ABORT,'recipient missing') END;
  SELECT CASE WHEN COALESCE(
    CAST(json_extract((SELECT game FROM saves WHERE user_id=NEW.sender),'$.farm.stock.'||json_quote(NEW.item)) AS INTEGER),0
  )<NEW.amount THEN RAISE(ABORT,'insufficient stock') END;
  UPDATE saves SET
    game=json_set(game,'$.farm.stock.'||json_quote(NEW.item),
      CAST(json_extract(game,'$.farm.stock.'||json_quote(NEW.item)) AS INTEGER)-NEW.amount),
    revision=revision+1,updated_at=datetime('now')
  WHERE user_id=NEW.sender;
  UPDATE saves SET
    game=json_set(game,'$.farm.stock.'||json_quote(NEW.item),
      COALESCE(CAST(json_extract(game,'$.farm.stock.'||json_quote(NEW.item)) AS INTEGER),0)+NEW.amount),
    revision=revision+1,updated_at=datetime('now')
  WHERE user_id=NEW.receiver;
END;
