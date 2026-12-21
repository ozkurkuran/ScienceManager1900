PRAGMA foreign_keys=ON;
CREATE TABLE batch(id TEXT PRIMARY KEY, digest TEXT NOT NULL, imported_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE raw(batch_id TEXT REFERENCES batch(id), line INTEGER, body TEXT NOT NULL, status TEXT NOT NULL CHECK(status IN ('pending','quarantine','approved','rejected')), reason TEXT, PRIMARY KEY(batch_id,line));
CREATE TABLE entity(id TEXT PRIMARY KEY, kind TEXT NOT NULL, label TEXT NOT NULL, attrs TEXT NOT NULL CHECK(json_valid(attrs)));
CREATE TABLE alias(namespace TEXT, external_id TEXT, entity_id TEXT NOT NULL REFERENCES entity(id), PRIMARY KEY(namespace,external_id));
CREATE TABLE source(id TEXT PRIMARY KEY, url TEXT NOT NULL, title TEXT NOT NULL, rights TEXT NOT NULL);
CREATE TABLE claim(id TEXT PRIMARY KEY, subject TEXT NOT NULL REFERENCES entity(id), predicate TEXT NOT NULL, value_json TEXT NOT NULL CHECK(json_valid(value_json)), source_id TEXT NOT NULL REFERENCES source(id), locator TEXT NOT NULL, batch_id TEXT, line INTEGER, reviewer TEXT NOT NULL, FOREIGN KEY(batch_id,line) REFERENCES raw(batch_id,line));
CREATE INDEX claims_by_subject ON claim(subject,predicate);
CREATE TABLE route(id TEXT PRIMARY KEY, target TEXT NOT NULL REFERENCES entity(id), model TEXT NOT NULL);
-- Any route suffices. Within a route all groups are required, within a group any test suffices.
CREATE TABLE requirement(route_id TEXT REFERENCES route(id), group_no INTEGER NOT NULL, item_id TEXT REFERENCES entity(id), op TEXT CHECK(op IN ('known','available','>=','<=')), threshold REAL, unit TEXT, basis TEXT NOT NULL, PRIMARY KEY(route_id,group_no,item_id,op), CHECK((op IN ('known','available') AND threshold IS NULL) OR (op IN ('>=','<=') AND threshold IS NOT NULL AND unit IS NOT NULL)));
CREATE TABLE capability(model_id TEXT REFERENCES entity(id), feature_id TEXT REFERENCES entity(id), value REAL NOT NULL, unit TEXT NOT NULL, conditions TEXT NOT NULL, claim_id TEXT REFERENCES claim(id), PRIMARY KEY(model_id,feature_id,conditions));
CREATE TABLE balance(version TEXT, route_id TEXT REFERENCES route(id), params TEXT NOT NULL CHECK(json_valid(params)), PRIMARY KEY(version,route_id));
