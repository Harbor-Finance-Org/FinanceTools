import { ReactNode, useEffect, useMemo, useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { MONTHS_PER_YEAR } from "../tools/shared/financeMath";

export type MonthlyBreakdownTableColumn<Row, Summary = Row> = {
  key: string;
  header: ReactNode;
  className?: string;
  render: (row: Row) => ReactNode;
  renderSummary?: (
    summary: Summary,
    rows: Row[],
    groupLabel: string,
  ) => ReactNode;
};

type MonthlyBreakdownTableProps<Row, Summary = Row> = {
  title: string;
  description?: string;
  rows: Row[];
  columns: Array<MonthlyBreakdownTableColumn<Row, Summary>>;
  getMonth: (row: Row) => number;
  getRowKey: (row: Row) => string | number;
  getGroupKey?: (row: Row) => string;
  getGroupLabel?: (groupKey: string, rows: Row[]) => string;
  getGroupSubtitle?: (groupKey: string, rows: Row[]) => string;
  getGroupSummary?: (rows: Row[], groupKey: string) => Summary;
  emptyMessage?: string;
  rowCountLabel?: string;
  minWidthClassName?: string;
  maxHeightClassName?: string;
  expandAllByDefault?: boolean;
  defaultExpandedGroupCount?: number;
};

type MonthlyGroup<Row, Summary> = {
  key: string;
  label: string;
  subtitle?: string;
  rows: Row[];
  summary?: Summary;
};

export function MonthlyBreakdownTable<Row, Summary = Row>({
  title,
  description,
  rows,
  columns,
  getMonth,
  getRowKey,
  getGroupKey,
  getGroupLabel,
  getGroupSubtitle,
  getGroupSummary,
  emptyMessage = "No monthly rows to show.",
  rowCountLabel,
  minWidthClassName = "min-w-[980px]",
  maxHeightClassName = "max-h-[720px]",
  expandAllByDefault = false,
  defaultExpandedGroupCount = 1,
}: MonthlyBreakdownTableProps<Row, Summary>) {
  const groups = useMemo(
    () =>
      buildGroups({
        rows,
        getMonth,
        getGroupKey,
        getGroupLabel,
        getGroupSubtitle,
        getGroupSummary,
      }),
    [
      rows,
      getMonth,
      getGroupKey,
      getGroupLabel,
      getGroupSubtitle,
      getGroupSummary,
    ],
  );
  const groupKeysSignature = groups.map((group) => group.key).join("|");
  const [expandedGroupKeys, setExpandedGroupKeys] = useState<Set<string>>(
    () => getInitialExpandedKeys(groups, expandAllByDefault, defaultExpandedGroupCount),
  );

  useEffect(() => {
    setExpandedGroupKeys(
      getInitialExpandedKeys(groups, expandAllByDefault, defaultExpandedGroupCount),
    );
  }, [groupKeysSignature, expandAllByDefault, defaultExpandedGroupCount]);

  function toggleGroup(groupKey: string) {
    setExpandedGroupKeys((currentKeys) => {
      const nextKeys = new Set(currentKeys);

      if (nextKeys.has(groupKey)) {
        nextKeys.delete(groupKey);
      } else {
        nextKeys.add(groupKey);
      }

      return nextKeys;
    });
  }

  return (
    <section className="rounded-[22px] border border-white/80 bg-white/85 p-5 shadow-panel backdrop-blur">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-ink">{title}</h2>
          {description ? (
            <p className="mt-1 text-sm text-muted-ink">{description}</p>
          ) : null}
        </div>
        <p className="text-sm font-medium text-muted-ink">
          {rowCountLabel ?? `${rows.length} rows`}
        </p>
      </div>

      <div
        className={`mt-5 overflow-auto rounded-2xl border border-line bg-white ${maxHeightClassName}`}
      >
        {rows.length > 0 ? (
          <table className={`${minWidthClassName} w-full border-collapse text-left text-sm`}>
            <thead className="bg-pane text-xs uppercase tracking-[0.08em] text-muted-ink">
              <tr>
                {columns.map((column) => (
                  <th
                    key={column.key}
                    className="sticky top-0 z-20 bg-pane px-4 py-3 font-semibold shadow-[inset_0_-1px_0_#D9D9DE]"
                  >
                    {column.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {groups.map((group) => {
                const isExpanded = expandedGroupKeys.has(group.key);

                return (
                  <TableGroup
                    key={group.key}
                    group={group}
                    columns={columns}
                    isExpanded={isExpanded}
                    getRowKey={getRowKey}
                    onToggle={() => toggleGroup(group.key)}
                  />
                );
              })}
            </tbody>
          </table>
        ) : (
          <div className="flex min-h-48 items-center justify-center px-6 text-center text-sm font-medium text-muted-ink">
            {emptyMessage}
          </div>
        )}
      </div>
    </section>
  );
}

type TableGroupProps<Row, Summary> = {
  group: MonthlyGroup<Row, Summary>;
  columns: Array<MonthlyBreakdownTableColumn<Row, Summary>>;
  isExpanded: boolean;
  getRowKey: (row: Row) => string | number;
  onToggle: () => void;
};

function TableGroup<Row, Summary>({
  group,
  columns,
  isExpanded,
  getRowKey,
  onToggle,
}: TableGroupProps<Row, Summary>) {
  const Icon = isExpanded ? ChevronDown : ChevronRight;

  return (
    <>
      <tr className="bg-pane/70 align-top">
        {columns.map((column, columnIndex) => (
          <td
            key={column.key}
            className={`px-4 py-3 font-semibold text-ink ${column.className ?? ""}`}
          >
            {columnIndex === 0 ? (
              <button
                type="button"
                aria-expanded={isExpanded}
                onClick={onToggle}
                className="flex items-start gap-2 rounded-lg text-left transition hover:text-[var(--color-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] focus:ring-offset-2"
              >
                <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  <span className="block">{group.label}</span>
                  {group.subtitle ? (
                    <span className="mt-0.5 block text-xs font-medium text-muted-ink">
                      {group.subtitle}
                    </span>
                  ) : null}
                </span>
              </button>
            ) : group.summary && column.renderSummary ? (
              column.renderSummary(group.summary, group.rows, group.label)
            ) : null}
          </td>
        ))}
      </tr>
      {isExpanded
        ? group.rows.map((row) => (
            <tr key={getRowKey(row)} className="align-top">
              {columns.map((column, columnIndex) => (
                <td
                  key={column.key}
                  className={`px-4 py-3 ${
                    columnIndex === 0 ? "pl-9 font-medium text-ink" : ""
                  } ${column.className ?? ""}`}
                >
                  {column.render(row)}
                </td>
              ))}
            </tr>
          ))
        : null}
    </>
  );
}

function buildGroups<Row, Summary>({
  rows,
  getMonth,
  getGroupKey,
  getGroupLabel,
  getGroupSubtitle,
  getGroupSummary,
}: {
  rows: Row[];
  getMonth: (row: Row) => number;
  getGroupKey?: (row: Row) => string;
  getGroupLabel?: (groupKey: string, rows: Row[]) => string;
  getGroupSubtitle?: (groupKey: string, rows: Row[]) => string;
  getGroupSummary?: (rows: Row[], groupKey: string) => Summary;
}): Array<MonthlyGroup<Row, Summary>> {
  const groupedRows = new Map<string, Row[]>();

  rows.forEach((row) => {
    const groupKey =
      getGroupKey?.(row) ??
      String(Math.floor((getMonth(row) - 1) / MONTHS_PER_YEAR) + 1);
    const existingRows = groupedRows.get(groupKey) ?? [];
    existingRows.push(row);
    groupedRows.set(groupKey, existingRows);
  });

  return Array.from(groupedRows.entries()).map(([groupKey, groupRows]) => ({
    key: groupKey,
    label: getGroupLabel?.(groupKey, groupRows) ?? `Year ${groupKey}`,
    subtitle: getGroupSubtitle?.(groupKey, groupRows),
    rows: groupRows,
    summary: getGroupSummary?.(groupRows, groupKey),
  }));
}

function getInitialExpandedKeys<Row, Summary>(
  groups: Array<MonthlyGroup<Row, Summary>>,
  expandAllByDefault: boolean,
  defaultExpandedGroupCount: number,
): Set<string> {
  const expandedGroups = expandAllByDefault
    ? groups
    : groups.slice(0, defaultExpandedGroupCount);

  return new Set(expandedGroups.map((group) => group.key));
}
