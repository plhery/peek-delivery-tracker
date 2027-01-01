#!/usr/bin/env bash
set -euo pipefail

repo_root=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
database_url=${TEST_DATABASE_URL:-}

# `--numbers [commit]` runs only the first check, on that commit's migrations (the pre-push hook's, .githooks).
numbers_only=0
numbers_of=
if [[ "${1:-}" == --numbers ]]; then
  numbers_only=1
  numbers_of=${2:-}
fi

# The migrations' file names: the working tree's, or the commit's.
migration_names() {
  if [[ -n "$numbers_of" ]]; then
    git -C "$repo_root" ls-tree --name-only "$numbers_of" supabase/migrations/ | sed 's#.*/##' | grep '\.sql$' || true
  else
    find "$repo_root/supabase/migrations" -maxdepth 1 -type f -name '*.sql' -exec basename {} \;
  fi
}

# Each migration has a number of its own: two sessions picking the same one leave the order between them to the
# rest of the name. These pairs were applied before the check, under their names.
applied_pairs=" 20260911120000 20260912090000 20261106110000 20261110170000 "
shared=0
while read -r count number; do
  if (( count > 2 )) || [[ "$applied_pairs" != *" $number "* ]]; then
    echo "Migrations share the number $number; give the newer one a later number:" >&2
    migration_names | grep "^${number}_" | sort >&2
    shared=1
  fi
done < <(migration_names | cut -d_ -f1 | sort | uniq -c | awk '$1 > 1')
if (( shared )); then
  exit 1
fi
if (( numbers_only )); then
  exit 0
fi

# The dry run and the apply wrap each migration in a transaction of their own (docs/DEPLOYMENT.md), as this script
# does: a migration's own commit would end the dry run's for real, and its rollback would only warn. Lines inside a
# dollar-quoted body (plpgsql's `begin` and `end;`) don't count.
wrapped=0
for migration in "$repo_root"/supabase/migrations/*.sql; do
  if awk '!body && tolower($0) ~ /^[[:space:]]*(begin|commit|rollback|end|abort|start[[:space:]]+transaction)([[:space:]]+(work|transaction))?[[:space:]]*;/ { found = 1 }
    { if (gsub(/\$[A-Za-z_]*\$/, "&") % 2) body = !body }
    END { exit !found }' "$migration"; then
    echo "$(basename "$migration") has a transaction of its own: leave begin and commit to the dry run and the apply" >&2
    wrapped=1
  fi
done
if (( wrapped )); then
  exit 1
fi

if [[ -z "$database_url" ]]; then
  echo "TEST_DATABASE_URL is required" >&2
  exit 2
fi

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/bootstrap.sql"

# A migration is applied before the server it serves, and the running server keeps calling the functions it changes
# (docs/DEPLOYMENT.md): each call that worked before a migration must work after it, unless the migration starts with
# "-- After its server.". These two dropped functions before the check, each applied with the server it served.
calls_changed_before=" 20260715000000_shared_backend 20261008230000_drop_on_screen_deliveries "
calls_before=$(mktemp)
trap 'rm -f "$calls_before"' EXIT
server_calls() {
  psql "$database_url" -X -At -v ON_ERROR_STOP=1 "$@" -f "$repo_root/supabase/tests/server_calls.sql"
}
# The check finds a required argument added to a function, and lets an optional one through.
psql "$database_url" -X -q -v ON_ERROR_STOP=1 \
  -c "create function public.server_calls_probe(p_a text) returns boolean language sql as 'select true'"
server_calls > "$calls_before"
psql "$database_url" -X -q -v ON_ERROR_STOP=1 --single-transaction \
  -c "drop function public.server_calls_probe(text)" \
  -c "create function public.server_calls_probe(p_a text, p_b boolean default false) returns boolean language sql as 'select p_b'"
if [[ -n "$(server_calls -v before_file="$calls_before")" ]]; then
  echo "The check of the running server's calls refuses an optional argument" >&2
  exit 1
fi
psql "$database_url" -X -q -v ON_ERROR_STOP=1 --single-transaction \
  -c "drop function public.server_calls_probe(text, boolean)" \
  -c "create function public.server_calls_probe(p_a text, p_b boolean) returns boolean language sql as 'select p_b'"
if [[ "$(server_calls -v before_file="$calls_before")" != *"server_calls_probe(text): a call with (p_a) finds no function"* ]]; then
  echo "The check of the running server's calls misses a required argument" >&2
  exit 1
fi
psql "$database_url" -X -q -v ON_ERROR_STOP=1 -c "drop function public.server_calls_probe(text, boolean)"
broken_calls=0

while IFS= read -r migration; do
  if [[ "$(basename "$migration")" == "20260715000000_shared_backend.sql" ]]; then
    psql "$database_url" -X -v ON_ERROR_STOP=1 \
      -f "$repo_root/supabase/tests/pre_shared_backend.sql"
  fi
  if [[ "$(basename "$migration")" == "20260805200000_restore_user_ownership.sql" ]]; then
    psql "$database_url" -X -v ON_ERROR_STOP=1 \
      -f "$repo_root/supabase/tests/pre_restore_user_ownership.sql"
  fi
  if [[ "$(basename "$migration")" == "20260806130000_fix_to_be_delivered_stage.sql" ]]; then
    psql "$database_url" -X -v ON_ERROR_STOP=1 \
      -f "$repo_root/supabase/tests/pre_fix_to_be_delivered_stage.sql"
  fi
  if [[ "$(basename "$migration")" == "20260825160000_delivery_live_activities.sql" ]]; then
    psql "$database_url" -X -v ON_ERROR_STOP=1 \
      -f "$repo_root/supabase/tests/pre_notification_event_times.sql"
  fi
  if [[ "$(basename "$migration")" == "20260901210000_add_india_post.sql" ]]; then
    psql "$database_url" -X -v ON_ERROR_STOP=1 \
      -f "$repo_root/supabase/tests/pre_india_post.sql"
  fi
  if [[ "$(basename "$migration")" == "20260911150000_short_invitation_previews.sql" ]]; then
    psql "$database_url" -X -v ON_ERROR_STOP=1 \
      -f "$repo_root/supabase/tests/pre_short_invitation_previews.sql"
  fi
  if [[ "$(basename "$migration")" == "20260911180000_keep_previous_invitations.sql" ]]; then
    psql "$database_url" -X -v ON_ERROR_STOP=1 \
      -f "$repo_root/supabase/tests/pre_multiple_invitations.sql"
  fi
  if [[ "$(basename "$migration")" == "20261002120000_parcel_sharing.sql" ]]; then
    psql "$database_url" -X -v ON_ERROR_STOP=1 \
      -f "$repo_root/supabase/tests/pre_parcel_sharing.sql"
  fi
  if [[ "$(basename "$migration")" == "20261005030000_provider_carrier_labels.sql" ]]; then
    psql "$database_url" -X -v ON_ERROR_STOP=1 \
      -f "$repo_root/supabase/tests/pre_provider_carrier_labels.sql"
  fi
  if [[ "$(basename "$migration")" == "20261008050000_review_queue_replays.sql" ]]; then
    psql "$database_url" -X -v ON_ERROR_STOP=1 \
      -f "$repo_root/supabase/tests/pre_review_queue_replays.sql"
  fi
  # These replay repairs that also moved Live Activity rows, so they run while those tables are still there.
  if [[ "$(basename "$migration")" == "20261217160000_remove_live_activities.sql" ]]; then
    for replay in india_post_flights changed_scan_details retimed_scans dhl_express_facility_clocks \
      seventeentrack_india_post_copies universal_clock_copies remaining_scan_copies dhl_express_wall_clock_copies \
      dated_stage_sightings whole_hour_provider_copies misread_clock_provider_copies universal_provider_notices; do
      psql "$database_url" -X -v ON_ERROR_STOP=1 -f "$repo_root/supabase/tests/$replay.sql"
    done
  fi
  name=$(basename "$migration" .sql)
  checked=0
  if [[ "$(head -n 1 "$migration")" != '-- After its server.' && "$calls_changed_before" != *" $name "* ]] \
    && grep -qiE 'function|procedure|cascade' "$migration"; then
    server_calls > "$calls_before"
    checked=1
  fi
  psql "$database_url" -X -v ON_ERROR_STOP=1 --single-transaction -f "$migration"
  if (( checked )); then
    broken=$(server_calls -v before_file="$calls_before")
    if [[ -n "$broken" ]]; then
      echo "$name breaks calls that the running server makes until its own server is deployed:" >&2
      sed 's/^/  /' <<< "$broken" >&2
      broken_calls=1
    fi
  fi
  if [[ "$(basename "$migration")" == "20261008050000_review_queue_replays.sql" ]]; then
    psql "$database_url" -X -v ON_ERROR_STOP=1 \
      -f "$repo_root/supabase/tests/review_queue_replays.sql"
  fi
  if [[ "$(basename "$migration")" == "20261005030000_provider_carrier_labels.sql" ]]; then
    psql "$database_url" -X -v ON_ERROR_STOP=1 \
      -f "$repo_root/supabase/tests/provider_carrier_labels.sql"
  fi
  if [[ "$(basename "$migration")" == "20260911150000_short_invitation_previews.sql" ]]; then
    psql "$database_url" -X -v ON_ERROR_STOP=1 \
      -f "$repo_root/supabase/tests/short_invitation_previews.sql"
  fi
  if [[ "$(basename "$migration")" == "20261002120000_parcel_sharing.sql" ]]; then
    psql "$database_url" -X -v ON_ERROR_STOP=1 \
      -f "$repo_root/supabase/tests/parcel_sharing_upgrade.sql"
  fi
done < <(find "$repo_root/supabase/migrations" -maxdepth 1 -type f -name '*.sql' | sort)
if (( broken_calls )); then
  echo "Keep the old calls working (a new argument takes a default), or start the migration with \"-- After its server.\"" >&2
  exit 1
fi

# A deployment asks production which migrations it lacks, so each one must record itself.
unrecorded=$(comm -23 \
  <(find "$repo_root/supabase/migrations" -maxdepth 1 -type f -name '*.sql' -exec basename {} .sql \; | sort) \
  <(psql "$database_url" -X -At -v ON_ERROR_STOP=1 -c 'select name from public.applied_migrations order by name' | sort))
if [[ -n "$unrecorded" ]]; then
  echo "These migrations do not end by recording themselves:" >&2
  sed "s/.*/  insert into public.applied_migrations (name) values ('&') on conflict do nothing;/" <<< "$unrecorded" >&2
  exit 1
fi

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/assertions.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/tracking_sync.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/settle_repaired_parcels.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/planzer_event_stages.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/notification_event_times.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/notification_locales.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/owner_locale.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/friends.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/friendship_receipts.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/reference_indexes.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/sync_job_leases.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/scheduled_run_holds.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/sync_revision_fence.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/worker_leases.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/multiple_invitations.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/standalone_invitations.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/invitation_outcomes.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/invitation_cap.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/carrier_history_stages.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/linked_tracking.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/answered_carrier_identity.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/absorbed_event_copies.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/automatic_links.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/tracking_routing.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/audited_tracking_stages.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/proofread_tracking_stages.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/refined_tracking_stages.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/planzer_delivered_wording.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/amazon_shipping.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/ems.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/tracking_status_observations.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/exception_stage.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/tracking_health.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/carrier_outages.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/carrier_refusals.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/carrier_health_days.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/carrier_quality_days.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/first_news_days.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/app_notices.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/tracking_support_cases.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/tracking_routing_signals.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/parcel_links.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/parcel_link_postcodes.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/guest_postcode_country.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/guest_postcodes.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/parcel_link_carrier.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/parcel_sharing.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/app_link_alerts.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/android_push.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/unifiedpush_inbox.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/gift_messages.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/delivery_emails.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/unwatched_parcels.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/seen_parcels.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/omgo.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/account_tracking_budgets.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/marked_delivered.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/inbound_mailboxes.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/inbound_mail_kept.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/email_added_push.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/assistant_access.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/assistant_refresh_lost.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/assistant_added_push.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/pickup_reminders.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/allowance_reports.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/native_lookup_verification.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/usage_metrics.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/guest_metrics.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/install_counts.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/carrier_goals.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/carrier_page_reads.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/opening_times.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/provider_requests.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/dhl_express_provider_input.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/forget_provider_input.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/remember_cleared_postcode.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/held_return_links.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/followed_returns.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/unconfirmed_delivery_alerts.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/published_carrier_catalog.sql"

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/known_carriers.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/letter_only_numbers_and_j_and_t_cargo.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/dhl_ecommerce_national_networks.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/international_dpd_postcode.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/international_mondial_relay_gls_postcode.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/delivery_notice_and_relay_hub_stages.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/la_poste_round_sort_stage.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/link_timeline_sources.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/drop_on_screen_deliveries.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/scraper_status_gaps.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/parcel_feedback.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/dpd_app_sessions.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/scraper_holds.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/peek_ai_models.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/peek_ai_call_cases.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/peek_ai_estimates.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/parcel_added_by.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/carrier_named_by.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/unrecognized_numbers.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/parcels_to_verify.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/outgoing_emails.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/email_follows.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/query_durations.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/retry_route_trial_attempts.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/retry_route_trial_reservations.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/applied_migrations.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/unchanged_tracking_checks.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/dpd_poland.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/emile.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/gofo_regions.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/universal_carriers.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/harvested_carriers.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/cacesa_and_gls_spain_postcode.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/xdp_postcode.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/gebrueder_weiss_postcode.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/dai_post.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/aramex_australia.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/instabox_notification_url.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/freightways_tracking_links.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/amazon_order_links.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/temu_order_links.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/shared_link_only_carriers.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/shop_import.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/guest_shop_import.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/deleted_numbers.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/asendia_postcode.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/aramex_new_zealand.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/forwarder_carriers.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/gls_poland_postcode.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/gls_austria_postcode.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/the_delivery_group_postcode.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/dpd_nl_be_postcode.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/gls_de_track_id_postcode.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/relay_postcode.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/dx_arrow_xl_postcode.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/ids_logistik_postcode.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/packs_transmission_postcode.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/postmedia_postcode.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/dhl_postcode.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/postnl_domestic_postcode.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/a_tu_hora_postcode.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/canpar_postcode.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/trackyourparcel_and_j_and_t_egypt.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/budbee_link.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/planzer_message_link.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/dachser_sscc.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/mondial_relay_shop_link.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/trunkrs_postcode.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/pickup_point_postcodes.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/jp_home_postcode.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/jd_logistics_phone_digits.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/j_and_t_peru_and_colombia.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/stone3pl.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/client_access.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/account_package_creation.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/parcel_orders.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/shop_on_parcels_and_orders.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/kept_shop_links.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/account_package_edits.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/account_provider_postcode.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/restaged_scan_copies.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/dropped_row_watermarks.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/hand_stage_changes.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/parcel_notes.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/email_notes.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/same_parcel_merges.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/private_scan_marks.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/early_answers.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/shop_api.sql"
psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/devices_changing_account.sql"

# The hourly review reads every queue: it must still run on the schema.
psql "$database_url" -X -v hours=24 -f "$repo_root/ops/review/signals.sql" > /dev/null
psql "$database_url" -X -v hours=24 -v until=2026-01-01T09:00Z -f "$repo_root/ops/review/signals.sql" > /dev/null

# It reads a dropped expected day on the parcel's own clock (passed, early, edge, unknown), unless the check that
# dropped it stored a failed attempt or hold (held) or its answer withdrew the day (withdrawn), and leaves out a
# carrier whose drops all passed.
psql "$database_url" -X -q -f "$repo_root/supabase/tests/review_dropped_days.sql"
dropped_section=$(psql "$database_url" -X -A -F '|' -v hours=24 -v until=2026-01-01T09:00Z -f "$repo_root/ops/review/signals.sql" \
  | awk '/^== Expected days dropped/ { section = 1; next } /^== / { section = 0 } section')
dropped=$(printf '%s\n' "$dropped_section" | awk '/^la-poste\|in_transit\|/' | cut -d '|' -f 4-10)
passed_only=$(printf '%s\n' "$dropped_section" | awk '/^dhl\|/')
psql "$database_url" -X -q -v ON_ERROR_STOP=1 -c "delete from auth.users where id = '19000000-0000-0000-0000-000000000001'"
if [[ "$dropped" != "8|3|2|1|0|1|1" ]]; then
  echo "dropped expected days read on the wrong clock: parcels|passed|early|edge|unknown|held|withdrawn = '$dropped'" >&2
  exit 1
fi
if [[ -n "$passed_only" ]]; then
  echo "dropped expected days list a carrier whose drops all passed: '$passed_only'" >&2
  exit 1
fi

# It counts a passed planned step at a clock its carrier holds back as written ahead apart (written), which the server
# serves greyed, from one only a broken rule shows (passed).
psql "$database_url" -X -q -f "$repo_root/supabase/tests/review_planned_steps.sql"
planned_steps=$(psql "$database_url" -X -A -F '|' -v hours=24 -f "$repo_root/ops/review/signals.sql" \
  | awk '/^== Planned steps passed/ { section = 1; next } /^== / { section = 0 } section' | awk '/^gzyl\|/' | cut -d '|' -f 3-5)
psql "$database_url" -X -q -v ON_ERROR_STOP=1 -c "delete from auth.users where id = '19000000-0000-0000-0000-000000000002'"
if [[ "$planned_steps" != "4|2|2" ]]; then
  echo "passed planned steps not told apart from those written ahead: with_plan|passed|written = '$planned_steps'" >&2
  exit 1
fi

# A direct failure whose check still answered is rescued; a carrier is listed from ten of them.
psql "$database_url" -X -q -f "$repo_root/supabase/tests/review_direct_rescued.sql"
direct_rescued=$(psql "$database_url" -X -A -F '|' -v hours=24 -f "$repo_root/ops/review/signals.sql" \
  | awk '/^== Direct steps failing/ { section = 1; next } /^== / { section = 0 } section' | awk '/^review-direct/')
psql "$database_url" -X -q -v ON_ERROR_STOP=1 -c "delete from public.tracking_health_samples where subject like 'review-direct%'"
if [[ "$direct_rescued" != "review-direct|adapters|15|14|12|challenge" ]]; then
  echo "direct steps behind a fallback: carrier|lane|direct_checks|failed|rescued|usual = '$direct_rescued'" >&2
  exit 1
fi

# A carrier that got worse is told the day after; one as bad as ever, once a week on Friday, what is over by its last day,
# failures under 2 % or what a lane judged fine aside.
psql "$database_url" -X -q -f "$repo_root/supabase/tests/review_carriers_worse.sql"
for told in 'T16:30Z|' 'T17:30Z|review-bad failed 63 of 70 (59000003); review-rare failed 12 of 60 (59000004); review-lost lost 7 of 1400 (59000006)|adapters'; do
  measures=$(psql "$database_url" -X -A -F '|' -v hours=1 -v until="2026-01-02${told%%|*}" -f "$repo_root/ops/review/signals.sql" \
    | awk '/^== Carriers (that got worse|always worst)/ { section = 1; next } /^== / { section = 0 } section' \
    | grep '^review-' || true)
  expected="review-worse|failed|adapters|5 of 20|0 of 280|59000001 59000002"
  [[ -z "${told#*|}" ]] || expected+=$'\n'"${told#*|}"
  if [[ "$measures" != "$expected" ]]; then
    echo "carriers that got worse, and the week's worst, at ${told%%|*}: '$measures' instead of '$expected'" >&2
    exit 1
  fi
done
psql "$database_url" -X -q -v ON_ERROR_STOP=1 -c "delete from metrics.carrier_quality_days where day < '2026-01-02'" \
  -c "delete from private.carrier_quality_parcels where day < '2026-01-02'"

# A check the fence refused saved nothing: the stale stage it loaded is no step back.
psql "$database_url" -X -q -f "$repo_root/supabase/tests/review_step_backs.sql"
step_section=$(psql "$database_url" -X -A -F '|' -v hours=24 -v until=2026-01-01T09:00Z -f "$repo_root/ops/review/signals.sql" \
  | awk '/^== Stage step-backs/ { section = 1; next } /^== / { section = 0 } section')
step_backs=$(awk '/^la-poste\|/' <<< "$step_section" | cut -d '|' -f 1-3,9-10)
psql "$database_url" -X -q -v ON_ERROR_STOP=1 -c "delete from auth.users where id = '19000000-0000-0000-0000-000000000002'" \
  -c "delete from public.tracking_status_observations where observation_key = encode(sha256('review-step-backs re-read'), 'hex')"
if [[ "$step_backs" != "la-poste|delivered|in_transit|1|19000000" ]]; then
  echo "stage step-backs: carrier|from|to|parcels|sample = '$step_backs'" >&2
  exit 1
fi
for correction in 'dhl|delivered|returned|' 'dhl|returned|delivered|'; do
  if ! grep -Fq "$correction" <<< "$step_section"; then
    echo "Missing terminal stage correction: $correction" >&2
    exit 1
  fi
done
# A linked parcel's two legs, and a parcel and the same one merged into it, are read apart: neither stepped back.
if grep -q '39000000' <<< "$step_section"; then
  echo "stage step-backs read across a linked parcel's legs: $(grep '39000000' <<< "$step_section")" >&2
  exit 1
fi
# A parcel handed over in place keeps one leg: its step back is listed.
if ! grep -q '49000000' <<< "$step_section"; then
  echo "stage step-backs miss a parcel handed over in place: '$step_section'" >&2
  exit 1
fi
# A step a scraper release's re-reading of a stored scan explains is left out; one whose scan the mapped release
# stored is listed.
re_read=$(awk '/^cj-packet\|/' <<< "$step_section" | cut -d '|' -f 1-3,9-10)
if [[ "$re_read" != "cj-packet|in_transit|accepted|1|69000000" ]]; then
  echo "stage step-backs after a scraper release's re-reading: carrier|from|to|parcels|sample = '$re_read'" >&2
  exit 1
fi

# A repeat of a closed case is listed as a case of its own; one of an open case counts under it.
psql "$database_url" -X -q -f "$repo_root/supabase/tests/review_support_repeats.sql"
review=$(psql "$database_url" -X -A -F '|' -v hours=24 -v until=2026-01-01T09:00Z -f "$repo_root/ops/review/signals.sql")
psql "$database_url" -X -q -v ON_ERROR_STOP=1 -c "delete from public.tracking_support_cases where tracking_number like 'REVIEW%'" \
  -c "delete from auth.users where id = '19000000-0000-0000-0000-000000000063'"
support=$(awk '/^== Support cases/ { section = 1; next } /^== / { section = 0 } section' <<< "$review")
if [[ "$(awk '/^unknown\|-\|unknown_shape\|/' <<< "$support" | cut -d '|' -f 5-6)" != "2|1" ]]; then
  echo "support cases: cases|repeats = '$(awk '/^unknown\|-\|unknown_shape\|/' <<< "$support" | cut -d '|' -f 5-6)'" >&2
  exit 1
fi
# A case of an earlier day is listed in the window it opened again.
if [[ "$(awk '/^gls-germany\|/' <<< "$support" | cut -d '|' -f 3-5)" != "ambiguous_shape|carriers|1" ]]; then
  echo "a case opened again: '$(grep '^gls-germany|' <<< "$support")'" >&2
  exit 1
fi
# A case whose filed carrier tracked the number is listed apart: nothing waits on it.
learn=$(awk '/^== Shapes detection could learn/ { section = 1; next } /^== / { section = 0 } section' <<< "$review" \
  | awk '/^paack\|/' | cut -d '|' -f 3-5)
if grep -q '^paack|' <<< "$support" || [[ "$learn" != "recognition_unknown|carriers|1" ]]; then
  echo "a case its carrier tracked: support cases '$(grep '^paack|' <<< "$support")', shapes to learn '$learn'" >&2
  exit 1
fi
# So is one whose check began under no carrier and filed its parcel under the carrier that tracked the number; one whose
# parcel is still filed under no carrier stays a support case.
learn=$(awk '/^== Shapes detection could learn/ { section = 1; next } /^== / { section = 0 } section' <<< "$review" \
  | awk '/^yunda\|/' | cut -d '|' -f 3-5)
still=$(awk '/^unknown\|-\|recognition_unknown\|/' <<< "$support" | cut -d '|' -f 5)
if [[ "$learn" != "recognition_unknown|carriers|1" || "$still" != "1" ]]; then
  echo "a case its check filed under the carrier that tracked it: shapes to learn '$learn', support cases '$still' (1)" >&2
  exit 1
fi

# A delivered parcel a hand fix reopened in the last hour waits for the check the schedule brings; one still unchecked
# an hour after its fix, like one never reopened, is a scheduler fault. So is a daily check over two hours late, and
# not one an hour late, and a check the scheduled runs find two hours late by the parcel's own cadence.
psql "$database_url" -X -q -f "$repo_root/supabase/tests/review_reopened_unchecked.sql"
unchecked=$(psql "$database_url" -X -A -F '|' -v hours=24 -f "$repo_root/ops/review/signals.sql" \
  | awk '/^== Followed parcels not checked two hours past their turn/ { section = 1; next } /^== / { section = 0 } section' \
  | awk '/^account\|speedx\|/' | cut -d '|' -f 6,8 | tr '\n' ' ')
psql "$database_url" -X -q -v ON_ERROR_STOP=1 -c "delete from auth.users where id = '19000000-0000-0000-0000-000000000062'" \
  -c "delete from public.sync_jobs where kind = 'scheduled' and result ? 'late_parcels'"
if [[ "$unchecked" != "7|over 26 h 1|due " ]]; then
  echo "followed parcels not checked two hours past their turn: parcels and why = '$unchecked' (7|over 26 h 1|due: a parcel a hand fix reopened 10 minutes ago waits for its check, those Peek stopped checking 30 days past their written delivery are left out, and so are one checked 25 h ago, one the last run found late and checked, one only the runs before found late, and one only the last two did)" >&2
  exit 1
fi

# A followed lookup its own carrier dropped a week after its newest scan is checked daily: not listed among those not
# checked for 8 h. One the carrier stopped listing three days after its newest scan still is.
psql "$database_url" -X -q -f "$repo_root/supabase/tests/review_dropped_lookup.sql"
unchecked=$(psql "$database_url" -X -A -F '|' -v hours=24 -f "$repo_root/ops/review/signals.sql" \
  | awk '/^== Followed lookups not checked for 8 h to 24 h/ { section = 1; next } /^== / { section = 0 } section' \
  | awk '/^seur\|error\|/' | cut -d '|' -f 4)
psql "$database_url" -X -q -v ON_ERROR_STOP=1 -c "
  delete from public.packages where tracking_number in ('EXAMPLEDROPPED01', 'EXAMPLEDROPPED02')"
if [[ "$unchecked" != "1" ]]; then
  echo "followed lookups not checked for 8 h: parcels = '$unchecked' (1: the lookup its carrier dropped 10 days after its newest scan is checked daily and left out)" >&2
  exit 1
fi

# An opening that meets a release's re-check already queued moves it up, and the re-check keeps the time it was queued:
# the check is coming, so neither list names the lookup. One whose re-check nothing moved up, or that still waits two
# hours after it was, is listed.
psql "$database_url" -X -q -f "$repo_root/supabase/tests/review_opened_release_check.sql"
review=$(psql "$database_url" -X -A -F '|' -v hours=24 -f "$repo_root/ops/review/signals.sql")
unchecked=$(awk '/^== Followed parcels not checked two hours past their turn/ { section = 1; next } /^== / { section = 0 } section' <<< "$review" \
  | awk '/^lookup\|mrw\|/' | cut -d '|' -f 6)
late=$(awk '/^== Followed lookups not checked for 8 h to 24 h/ { section = 1; next } /^== / { section = 0 } section' <<< "$review" \
  | awk '/^mrw\|ok\|/' | cut -d '|' -f 4)
psql "$database_url" -X -q -v ON_ERROR_STOP=1 -c "delete from public.packages where tracking_number like 'EXAMPLEOPENED0_'"
if [[ "$unchecked|$late" != "2|1" ]]; then
  echo "lookups whose re-check an opening moved up: not checked past their turn = '$unchecked' (2), for 8 h = '$late' (1)" >&2
  exit 1
fi

# Lookups behind schedule: listed when every scheduled run of the last 30 minutes, from 20 minutes back at least, found a
# followed lookup due for over an hour; not once a run finds them on time.
psql "$database_url" -X -q -v ON_ERROR_STOP=1 -c "
  insert into public.sync_jobs (kind, state, started_at, completed_at, result)
  select 'scheduled', 'succeeded', now() - minutes * interval '1 minute', now() - (minutes - 2) * interval '1 minute',
    jsonb_build_object('checked', 20, 'lookups_due', 300 + minutes, 'lookup_overdue_s', 3700 + minutes)
  from unnest(array[25, 15, 5]) as minutes"
behind_section() {
  psql "$database_url" -X -A -F '|' -v hours=1 -f "$repo_root/ops/review/signals.sql" \
    | awk '/^== Lookups behind schedule/ { section = 1; next } /^== / { section = 0 } section' | awk '/^lookup\|/'
}
behind=$(behind_section)
psql "$database_url" -X -q -v ON_ERROR_STOP=1 -c "
  update public.sync_jobs set result = result || '{\"lookup_overdue_s\": 600}' where kind = 'scheduled' and result->>'lookups_due' = '305'"
caught_up=$(behind_section)
psql "$database_url" -X -q -v ON_ERROR_STOP=1 -c "delete from public.sync_jobs where kind = 'scheduled' and result ? 'lookups_due'"
if [[ "$behind" != "lookup|3|305|61|61" || -n "$caught_up" ]]; then
  echo "lookups behind schedule: '$behind' (lookup|3|305|61|61), once a run caught up '$caught_up' (none)" >&2
  exit 1
fi

psql "$database_url" -X -v ON_ERROR_STOP=1 \
  -f "$repo_root/supabase/tests/j_and_t_phone_digits.sql"

# Closing a reader's answer marks it reviewed once. An answer other than right closes with an outcome.
feedback_id=$(psql "$database_url" -X -Atq -v ON_ERROR_STOP=1 -c "
  insert into public.parcel_feedback (id, tracking_number, carrier, answer, reasons, asked, via, app, locale, shown)
  values (gen_random_uuid(), 'TEST000000001', 'unknown', 'wrong', '{status}', 'page', 'link', 'web', 'en', '{}')
  returning id")
if psql "$database_url" -X -At -v id="$feedback_id" -v note="Routed to adapters by the watcher (07:00)" \
  -f "$repo_root/ops/review/close-feedback.sql" >/dev/null 2>&1; then
  echo "close-feedback.sql closed an answer other than right without an outcome" >&2; exit 1
fi
# One closed without an outcome, before one was asked for, takes it with the note after the first; given again, nothing.
routed="Routed to the adapters lane by the watcher (07:00): lane checks the reading"
psql "$database_url" -X -q -v ON_ERROR_STOP=1 -c "
  update public.parcel_feedback set reviewed_at = now(), review_note = '$routed' where id = '$feedback_id'"
if psql "$database_url" -X -At -v id="$feedback_id" -v note="Again" -f "$repo_root/ops/review/close-feedback.sql" >/dev/null 2>&1; then
  echo "close-feedback.sql left a closed answer without an outcome" >&2; exit 1
fi
closed=$(psql "$database_url" -X -At -v id="$feedback_id" -v note="Outcome: the status map was fixed" -v outcome=ours \
  -f "$repo_root/ops/review/close-feedback.sql")
[[ "$closed" == "$feedback_id|$routed Outcome: the status map was fixed|ours" ]] \
  || { echo "close-feedback.sql did not record the outcome: $closed" >&2; exit 1; }
closed=$(psql "$database_url" -X -At -v id="$feedback_id" -v note="Again" -v outcome=ours -f "$repo_root/ops/review/close-feedback.sql")
[[ -z "$closed" ]] || { echo "close-feedback.sql recorded the same outcome twice: $closed" >&2; exit 1; }
closed=$(psql "$database_url" -X -At -v id="$feedback_id" -v note="Again" -f "$repo_root/ops/review/close-feedback.sql")
[[ -z "$closed" ]] || { echo "close-feedback.sql changed an answer that has its outcome: $closed" >&2; exit 1; }
if psql "$database_url" -X -At -v id="$feedback_id" -v note="Typo" -v outcome=ourz -f "$repo_root/ops/review/close-feedback.sql" >/dev/null 2>&1; then
  echo "close-feedback.sql took an outcome that is none of the six" >&2; exit 1
fi
# A right answer needs none.
right_id=$(psql "$database_url" -X -Atq -v ON_ERROR_STOP=1 -c "
  insert into public.parcel_feedback (id, tracking_number, carrier, answer, asked, via, app, locale, shown)
  values (gen_random_uuid(), 'TEST000000009', 'unknown', 'right', 'page', 'link', 'web', 'en', '{}')
  returning id")
closed=$(psql "$database_url" -X -At -v id="$right_id" -v note="Seen" -f "$repo_root/ops/review/close-feedback.sql")
[[ "$closed" == "$right_id|Seen|" ]] || { echo "close-feedback.sql did not close a right answer: $closed" >&2; exit 1; }
psql "$database_url" -X -q -c "delete from public.parcel_feedback where id = '$right_id'"
# Grafana's weekly counts: one parcel judged and not good, its outcome ours.
week=$(psql "$database_url" -X -At -c "
  select judged || '|' || not_good || '|' || labelled || '|' || ours from metrics.reader_answer_weeks
  where week = (select date_trunc('week', created_at at time zone 'UTC')::date from public.parcel_feedback where id = '$feedback_id')")
[[ "$week" == "1|1|1|1" ]] || { echo "metrics.reader_answer_weeks counted '$week' (1|1|1|1)" >&2; exit 1; }
psql "$database_url" -X -q -c "delete from public.parcel_feedback where id = '$feedback_id'"

# A parcel not received goes to a lane only when the page said a carrier's scan delivered it; the others are counted.
psql "$database_url" -X -q -v ON_ERROR_STOP=1 -c "
  insert into public.parcel_feedback (id, tracking_number, carrier, answer, page_said, asked, via, app, locale, shown, created_at)
  values ('59000000-0000-4000-8000-000000000001', 'TEST000000002', 'dpd', 'not_received', 'delivered', 'page', 'link', 'web', 'en', '{}',
      now() - interval '1 hour'),
    ('59000000-0000-4000-8000-000000000002', 'TEST000000003', 'gzyl', 'not_received', 'written_ahead', 'page', 'link', 'web', 'en', '{}',
      now() - interval '1 hour'),
    ('59000000-0000-4000-8000-000000000003', 'TEST000000004', 'dpd', 'not_received', 'in_transit', 'page', 'link', 'web', 'en', '{}',
      now() - interval '1 hour')"
feedback=$(psql "$database_url" -X -A -F '|' -v hours=2 -f "$repo_root/ops/review/signals.sql" \
  | awk '/^== Reader feedback/ { section = 1; next } /^== / { section = 0 } section')
psql "$database_url" -X -q -c "delete from public.parcel_feedback where id::text like '59000000-%'"
listed=$(grep '^59000000-' <<< "$feedback" | awk -F '|' '{ print $1 "|" $5 "|" $NF }')
if [[ "$listed" != "59000000-0000-4000-8000-000000000001|not_received|adapters" ]] || ! grep -q ', 3 not received' <<< "$feedback"; then
  echo "reader feedback: parcels not received listed '$listed', counts '$(grep 'answers given' <<< "$feedback")'" >&2
  exit 1
fi

# An assistant's refresh sent again waits for a first use of the new access token under way, and then finds it used; that
# first use waits for the refresh, and then finds its token gone; two refreshes go one after the other. Each first call
# sleeps before it commits.
refreshed() {
  echo "public.refresh_assistant_tokens(repeat('$1', 32), 'peek_c_aaaaaaaaaaaaaaaaaaaaaa', repeat('$2', 32), now() + interval '1 hour', repeat('$3', 32), now() + interval '60 days') is not null"
}
new_access="public.assistant_token(repeat('a2', 32)) is not null"
for race in "$new_access|$(refreshed e1 a3 e3)|t|f" "$(refreshed e1 a3 e3)|$new_access|t|f" "$(refreshed e2 a3 e3)|$(refreshed e2 a4 e4)|t|t"; do
  IFS='|' read -r first_call second_call first_expected second_expected <<< "$race"
  psql "$database_url" -X -q -v ON_ERROR_STOP=1 -o /dev/null -c "
    delete from private.assistant_grants where user_id = '10000000-0000-0000-0000-000000000001';
    select public.open_assistant_code('10000000-0000-0000-0000-000000000001', 'peek_c_aaaaaaaaaaaaaaaaaaaaaa', 'Example assistant',
      'assistant.example.test', true, array['parcels:read'], repeat('c1', 32), 'https://assistant.example.test/callback', repeat('c', 43));
    select public.redeem_assistant_code(repeat('c1', 32), 'peek_c_aaaaaaaaaaaaaaaaaaaaaa', 'https://assistant.example.test/callback',
      repeat('c', 43), repeat('a1', 32), now() + interval '1 hour', repeat('e1', 32), now() + interval '60 days')"
  psql "$database_url" -X -q -v ON_ERROR_STOP=1 -o /dev/null -c "select $(refreshed e1 a2 e2)"
  first_answer=$(mktemp)
  psql "$database_url" -X -q -At -v ON_ERROR_STOP=1 -c "begin; select $first_call; select pg_sleep(1); commit" > "$first_answer" &
  first_session=$!
  for _ in {1..100}; do
    [[ $(psql "$database_url" -X -At -c "select count(*) from pg_stat_activity where wait_event = 'PgSleep'") == 0 ]] || break
    sleep 0.05
  done
  second=$(psql "$database_url" -X -At -v ON_ERROR_STOP=1 -c "select $second_call")
  wait "$first_session"
  first=$(head -1 "$first_answer")
  rm -f "$first_answer"
  going_on=$(psql "$database_url" -X -At -c "select count(*) from private.assistant_tokens where kind = 'refresh' and replaced_at is null
    and grant_id in (select id from private.assistant_grants where user_id = '10000000-0000-0000-0000-000000000001')")
  if [[ "$first|$second|$going_on" != "$first_expected|$second_expected|1" ]]; then
    echo "two calls at once on an assistant's tokens: $first_call, then $second_call: $first|$second with $going_on refresh tokens going on" >&2
    exit 1
  fi
done
psql "$database_url" -X -q -c "delete from private.assistant_grants where user_id = '10000000-0000-0000-0000-000000000001'"

# A worker claims no reader's job of an account, or of a carrier, whose other job this process has under way, and two workers
# woken at once don't take one each: the second claim waits for the first to commit (it sleeps here) and then sees it.
psql "$database_url" -X -q -f "$repo_root/supabase/tests/busy_account_claims.sql"
psql "$database_url" -X -q -f "$repo_root/supabase/tests/busy_carrier_claims.sql"
for second_parcel in "10000000-0000-0000-0000-000000000001', 'CLAIMTEST0002', 'dhl" "20000000-0000-0000-0000-000000000002', 'CLAIMTEST0002', 'ups"; do
  psql "$database_url" -X -q -v ON_ERROR_STOP=1 -c "
    insert into public.packages (id, user_id, tracking_number, carrier) values
      ('97200000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'CLAIMTEST0001', 'ups'),
      ('97200000-0000-0000-0000-000000000002', '$second_parcel');
    delete from public.sync_jobs;
    insert into public.sync_jobs (user_id, package_id, kind, reason)
    select user_id, id, 'package', 'opened' from public.packages where tracking_number like 'CLAIMTEST000_'"
  psql "$database_url" -X -q -At -v ON_ERROR_STOP=1 -c "
    begin; select id from public.claim_reader_sync_job('host:7:a:readers'); select pg_sleep(3); commit" > /dev/null &
  first_claim=$!
  for _ in {1..100}; do
    [[ $(psql "$database_url" -X -At -c "select count(*) from pg_stat_activity where wait_event = 'PgSleep'") == 0 ]] || break
    sleep 0.05
  done
  second=$(psql "$database_url" -X -At -c "select count(*) from public.claim_reader_sync_job('host:7:b:readers')")
  wait "$first_claim"
  under_way=$(psql "$database_url" -X -At -c "select count(*) from public.sync_jobs where state = 'running'")
  psql "$database_url" -X -q -v ON_ERROR_STOP=1 -c "delete from public.packages where tracking_number like 'CLAIMTEST000_'"
  if [[ "$second|$under_way" != "0|1" ]]; then
    echo "two workers claiming at once: the second took '$second' jobs beside '$second_parcel', $under_way under way (0|1)" >&2
    exit 1
  fi
done
