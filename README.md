### Useful

Command to shift all active cooling-off timers back by 1 day:

```sh
docker exec -it $(docker ps -q -f name=db) psql -U postgres -d finmind -c "UPDATE wishlist_items SET \"coolingOffExpiresAt\" = NOW() - INTERVAL '1 day' WHERE status = 'ACTIVE_COOLING';"
```