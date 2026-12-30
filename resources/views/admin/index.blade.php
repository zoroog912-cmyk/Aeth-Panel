@extends('layouts.admin')

@section('title')
    Overview
@endsection

@section('content-header')
    <h1>Administrative Overview<small>Live status and allocated resource usage across every node.</small></h1>
    <ol class="breadcrumb">
        <li><a href="{{ route('admin.index') }}">Admin</a></li>
        <li class="active">Overview</li>
    </ol>
@endsection

@section('content')
    <div class="aeth-overview" id="aethOverview">
        <div class="aeth-overview__toolbar">
            <div class="aeth-overview__status">
                <span class="aeth-overview__pulse" aria-hidden="true"></span>
                <span class="aeth-overview__status-title">Live panel status</span>
                <span class="aeth-overview__meta" id="aethOverviewMeta">Loading live status...</span>
            </div>
            <button type="button" class="btn btn-sm btn-default" id="aethOverviewRefresh">
                <i class="fa fa-refresh" aria-hidden="true"></i> Refresh
            </button>
        </div>

        <div class="aeth-overview__summary" id="aethOverviewSummary"></div>

        <div class="aeth-overview__section-head">
            <h2>Nodes</h2>
            <span id="aethOverviewNodesMeta"></span>
        </div>

        <div class="aeth-overview__nodes" id="aethOverviewNodes">
            <div class="aeth-overview__placeholder">
                <i class="fa fa-refresh fa-spin" aria-hidden="true"></i> Loading live node status...
            </div>
        </div>
    </div>
@endsection

@section('footer-scripts')
    @parent
    <script>
        (function () {
            var statusUrl = @json(route('admin.index.status'));
            var refreshInterval = 10000;
            var summaryEl = document.getElementById('aethOverviewSummary');
            var nodesEl = document.getElementById('aethOverviewNodes');
            var metaEl = document.getElementById('aethOverviewMeta');
            var nodesMetaEl = document.getElementById('aethOverviewNodesMeta');
            var refreshButton = document.getElementById('aethOverviewRefresh');
            var loading = false;

            function el(tag, className, text) {
                var node = document.createElement(tag);
                if (className) {
                    node.className = className;
                }
                if (text !== undefined && text !== null) {
                    node.textContent = text;
                }
                return node;
            }

            function trimNumber(value) {
                return (Math.round(value * 100) / 100).toString();
            }

            function formatStorage(mib) {
                if (mib === null || mib === undefined || isNaN(Number(mib))) {
                    return '\u2014';
                }
                var value = Number(mib);
                if (value >= 1048576) {
                    return trimNumber(value / 1048576) + ' TB';
                }
                if (value >= 1024) {
                    return trimNumber(value / 1024) + ' GB';
                }
                return trimNumber(value) + ' MB';
            }

            function formatCpu(percent) {
                if (percent === null || percent === undefined || isNaN(Number(percent))) {
                    return '\u2014';
                }
                return trimNumber(Number(percent) / 100) + ' cores';
            }

            function formatMetricValue(key, value) {
                if (value === null || value === undefined || isNaN(Number(value))) {
                    return '\u2014';
                }
                return key === 'cpu' ? formatCpu(value) : formatStorage(value);
            }

            function formatPercent(percent) {
                if (percent === null || percent === undefined || isNaN(Number(percent))) {
                    return '\u2014';
                }
                return trimNumber(Number(percent)) + '%';
            }

            function formatTime(value) {
                if (!value) {
                    return '';
                }
                var date = new Date(value);
                if (isNaN(date.getTime())) {
                    return '';
                }
                return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
            }

            function levelFor(percent) {
                if (percent === null || percent === undefined || isNaN(Number(percent))) {
                    return '';
                }
                var value = Number(percent);
                if (value >= 90) {
                    return ' is-danger';
                }
                if (value >= 70) {
                    return ' is-warning';
                }
                return '';
            }

            function buildProgress(percent, ariaLabel) {
                var bar = el('div', 'aeth-overview-progress' + levelFor(percent));
                var fill = el('span', 'aeth-overview-progress__fill');
                var width = 0;
                if (percent !== null && percent !== undefined && !isNaN(Number(percent))) {
                    width = Math.max(0, Math.min(100, Number(percent)));
                }
                fill.style.width = width + '%';
                bar.appendChild(fill);
                bar.setAttribute('role', 'progressbar');
                bar.setAttribute('aria-valuemin', '0');
                bar.setAttribute('aria-valuemax', '100');
                bar.setAttribute('aria-valuenow', String(Math.round(width)));
                bar.setAttribute('aria-label', ariaLabel);
                return bar;
            }

            function buildSummaryCard(label, key, metric, iconClass, cpuIncomplete) {
                metric = metric || { used: 0, total: null, percent: null };
                var card = el('div', 'aeth-overview-card');

                var head = el('div', 'aeth-overview-card__head');
                var iconWrap = el('span', 'aeth-overview-card__icon');
                var icon = el('i', 'fa ' + iconClass);
                icon.setAttribute('aria-hidden', 'true');
                iconWrap.appendChild(icon);
                head.appendChild(iconWrap);
                head.appendChild(el('span', 'aeth-overview-card__label', label));
                head.appendChild(el('span', 'aeth-overview-card__pct' + levelFor(metric.percent), formatPercent(metric.percent)));
                card.appendChild(head);

                var value = el('div', 'aeth-overview-card__value');
                value.appendChild(el('strong', '', formatMetricValue(key, metric.used)));
                value.appendChild(el('span', '', ' / ' + formatMetricValue(key, metric.total)));
                card.appendChild(value);

                card.appendChild(buildProgress(metric.percent, label + ' total usage'));

                var note = key === 'cpu' && cpuIncomplete
                    ? 'CPU capacity unavailable for offline nodes'
                    : 'Allocated across all nodes';
                card.appendChild(el('div', 'aeth-overview-card__note', note));

                return card;
            }

            function buildMetric(label, key, metric, iconClass) {
                metric = metric || { used: 0, total: null, percent: null };
                var wrap = el('div', 'aeth-overview-metric');

                var top = el('div', 'aeth-overview-metric__top');
                var labelWrap = el('span', 'aeth-overview-metric__label');
                var icon = el('i', 'fa ' + iconClass);
                icon.setAttribute('aria-hidden', 'true');
                labelWrap.appendChild(icon);
                labelWrap.appendChild(document.createTextNode(' ' + label));
                top.appendChild(labelWrap);

                var value = el('span', 'aeth-overview-metric__value');
                value.appendChild(el('strong', '', formatMetricValue(key, metric.used)));
                value.appendChild(document.createTextNode(' / ' + formatMetricValue(key, metric.total)));
                top.appendChild(value);
                wrap.appendChild(top);

                wrap.appendChild(buildProgress(metric.percent, label + ' usage for this node'));

                var foot = el('div', 'aeth-overview-metric__foot');
                foot.appendChild(el('span', '', formatPercent(metric.percent) + ' allocated'));
                wrap.appendChild(foot);

                return wrap;
            }

            function buildNodeCard(node) {
                var card = el('article', 'aeth-overview-node');

                var head = el('div', 'aeth-overview-node__head');
                var titleWrap = el('div', 'aeth-overview-node__title-wrap');
                var title = el('h3', 'aeth-overview-node__title');
                var link = el('a', '', node.name);
                link.href = node.url;
                title.appendChild(link);
                titleWrap.appendChild(title);

                var subParts = [];
                if (node.location) {
                    subParts.push(node.location);
                }
                if (node.fqdn) {
                    subParts.push(node.fqdn);
                }
                titleWrap.appendChild(el('p', 'aeth-overview-node__sub', subParts.join(' \u00b7 ')));
                head.appendChild(titleWrap);

                var statusLabel = node.status === 'online'
                    ? 'Online'
                    : (node.status === 'maintenance' ? 'Maintenance' : 'Offline');
                var badge = el('span', 'aeth-overview-status is-' + node.status);
                badge.appendChild(el('span', 'aeth-overview-status__dot'));
                badge.appendChild(document.createTextNode(statusLabel));
                head.appendChild(badge);
                card.appendChild(head);

                var meta = el('div', 'aeth-overview-node__meta');
                var serverCount = Number(node.server_count) || 0;
                meta.appendChild(el('span', '', serverCount === 1 ? '1 server' : serverCount + ' servers'));
                if (node.wings_version) {
                    meta.appendChild(el('span', '', 'Wings v' + node.wings_version));
                }
                if (node.maintenance && node.online) {
                    meta.appendChild(el('span', '', 'Wings reachable'));
                }
                card.appendChild(meta);

                var metrics = el('div', 'aeth-overview-node__metrics');
                metrics.appendChild(buildMetric('RAM', 'memory', node.memory, 'fa-server'));
                metrics.appendChild(buildMetric('CPU', 'cpu', node.cpu, 'fa-microchip'));
                metrics.appendChild(buildMetric('Disk', 'disk', node.disk, 'fa-hdd-o'));
                card.appendChild(metrics);

                return card;
            }

            function render(data) {
                var summary = data.summary || {};

                summaryEl.textContent = '';
                summaryEl.appendChild(buildSummaryCard('RAM', 'memory', summary.memory, 'fa-server', false));
                summaryEl.appendChild(
                    buildSummaryCard('CPU', 'cpu', summary.cpu, 'fa-microchip', summary.cpu && summary.cpu.complete === false)
                );
                summaryEl.appendChild(buildSummaryCard('Disk', 'disk', summary.disk, 'fa-hdd-o', false));

                nodesEl.textContent = '';
                var nodes = Array.isArray(data.nodes) ? data.nodes : [];
                if (!nodes.length) {
                    nodesEl.appendChild(el('div', 'aeth-overview__placeholder', 'No nodes have been configured yet.'));
                } else {
                    nodes.forEach(function (node) {
                        nodesEl.appendChild(buildNodeCard(node));
                    });
                }

                nodesMetaEl.textContent = nodes.length === 1 ? '1 node' : nodes.length + ' nodes';

                var nodeSummary = summary.nodes || {};
                var parts = [];
                parts.push((Number(nodeSummary.online) || 0) + ' / ' + (Number(nodeSummary.total) || 0) + ' online');
                if (nodeSummary.maintenance) {
                    parts.push(nodeSummary.maintenance + ' maintenance');
                }
                if (nodeSummary.offline) {
                    parts.push(nodeSummary.offline + ' offline');
                }
                var totalServers = Number(summary.servers) || 0;
                parts.push(totalServers === 1 ? '1 server' : totalServers + ' servers');
                var updated = formatTime(data.checked_at);
                if (updated) {
                    parts.push('Updated ' + updated);
                }
                metaEl.textContent = parts.join(' \u00b7 ');
            }

            function setLoadingState(isLoading) {
                if (!refreshButton) {
                    return;
                }
                refreshButton.disabled = isLoading;
                var icon = refreshButton.querySelector('i');
                if (icon) {
                    if (isLoading) {
                        icon.classList.add('fa-spin');
                    } else {
                        icon.classList.remove('fa-spin');
                    }
                }
            }

            function renderInitialError() {
                if (summaryEl.querySelector('.aeth-overview-card') || nodesEl.querySelector('.aeth-overview-node')) {
                    return;
                }
                nodesEl.textContent = '';
                var placeholder = el('div', 'aeth-overview__placeholder is-error');
                var icon = el('i', 'fa fa-exclamation-triangle');
                icon.setAttribute('aria-hidden', 'true');
                placeholder.appendChild(icon);
                placeholder.appendChild(document.createTextNode(' Unable to load live panel status.'));
                nodesEl.appendChild(placeholder);
            }

            function loadStatus() {
                if (loading) {
                    return;
                }
                loading = true;
                setLoadingState(true);

                fetch(statusUrl, {
                    method: 'GET',
                    credentials: 'same-origin',
                    headers: {
                        Accept: 'application/json',
                        'X-Requested-With': 'XMLHttpRequest'
                    },
                    cache: 'no-store'
                })
                    .then(function (response) {
                        if (!response.ok) {
                            throw new Error('Request failed with status ' + response.status);
                        }
                        return response.json();
                    })
                    .then(function (data) {
                        render(data);
                    })
                    .catch(function (error) {
                        renderInitialError();
                        metaEl.textContent = 'Unable to load live status. Retrying automatically.';
                        console.error('Failed to load admin overview status.', error);
                    })
                    .then(function () {
                        loading = false;
                        setLoadingState(false);
                    });
            }

            loadStatus();
            window.setInterval(function () {
                if (!document.hidden) {
                    loadStatus();
                }
            }, refreshInterval);

            document.addEventListener('visibilitychange', function () {
                if (!document.hidden) {
                    loadStatus();
                }
            });

            if (refreshButton) {
                refreshButton.addEventListener('click', function () {
                    loadStatus();
                });
            }
        })();
    </script>
@endsection
