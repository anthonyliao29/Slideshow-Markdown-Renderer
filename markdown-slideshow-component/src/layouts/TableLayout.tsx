import React from 'react';
import type { LayoutProps, TableData } from '../types';
import { extractTableData } from '../utils/layout-detector';

interface TableLayoutProps extends LayoutProps {
  slide?: {
    tableData?: TableData;
  };
}

const TableLayout: React.FC<TableLayoutProps> = ({ title, content, theme, metadata, slide, currentMode = 'normal', pageNumber, headerContext }) => {
  // Extract table data from content if not provided in slide
  const tableData = slide?.tableData || extractTableData(content);
  const { columnHeaders, rowHeaders, data, hasColumnHeaders, hasRowHeaders } = tableData;

  // Helper function to render cell content with list support
  const renderCellContent = (cellText: string) => {
    if (!cellText || !cellText.includes('- ')) {
      // No list items, return plain text
      return cellText;
    }

    // Split by '- ' to find list items
    const parts = cellText.split('- ');
    
    // Remove empty first part if string starts with '- '
    if (parts[0]?.trim() === '') {
      parts.shift();
    }
    
    // Filter out empty parts
    const validParts = parts.filter(part => part.trim() !== '');
    
    if (validParts.length === 0) {
      // No valid list items, return plain text
      return cellText;
    }

    // Create list items (even for single items)
    return (
      <ul style={{ 
        margin: 0, 
        paddingLeft: '1rem', 
        listStyleType: 'disc',
        fontSize: 'inherit',
        lineHeight: 'inherit'
      }}>
        {validParts.map((item, index) => (
          <li key={index} style={{ 
            margin: '0.1rem 0',
            fontSize: 'inherit',
            lineHeight: 'inherit'
          }}>
            {item.trim()}
          </li>
        ))}
      </ul>
    );
  };

  // Calculate dynamic font size based on table size
  const calculateTableSizing = (): { fontSize: string, lineHeight: string, headerFontSize: string } => {
    // In present mode, use fixed small sizes and let the component zoom handle scaling
    if (currentMode === 'present') {
      return {
        fontSize: '0.8rem',
        lineHeight: '1.2',
        headerFontSize: '0.9rem'
      };
    }

    const totalCells = data.length * (data[0]?.length || 0);
    const tableComplexity = Math.max(data.length, data[0]?.length || 0);

    // More conservative sizing for tables
    let fontSize: number;
    let lineHeight: string;
    let headerFontSize: string;

    if (tableComplexity <= 3 || totalCells <= 9) {
      // Small table - larger text
      fontSize = 1.0; // 16px
      lineHeight = '1.4';
      headerFontSize = '1.2rem';
    } else if (tableComplexity <= 4 || totalCells <= 16) {
      // Medium table
      fontSize = 0.9; // 14.4px
      lineHeight = '1.3';
      headerFontSize = '1.1rem';
    } else if (tableComplexity <= 5 || totalCells <= 25) {
      // Large table
      fontSize = 0.8; // 12.8px
      lineHeight = '1.2';
      headerFontSize = '1.0rem';
    } else {
      // Very large table - smallest readable size
      fontSize = 0.75; // 12px
      lineHeight = '1.1';
      headerFontSize = '0.9rem';
    }

    return {
      fontSize: `${fontSize}rem`,
      lineHeight,
      headerFontSize
    };
  };

  const sizing = calculateTableSizing();

  // Calculate grid template based on headers
  const totalColumns = hasRowHeaders ? (columnHeaders?.length || data[0]?.length || 0) + 1 : (columnHeaders?.length || data[0]?.length || 0);
  const totalRows = hasColumnHeaders ? data.length + 1 : data.length;

  return (
    <div className={`layout-table ${theme}`}>
      <div className="slide-header">
        <h1 className="slide-title">{title}</h1>
        {metadata?.author && (
          <div className="slide-author">By {metadata.author}</div>
        )}
      </div>

      <div className="slide-body">
        <div className="table-container"
             style={{
               display: 'grid',
               gridTemplateColumns: hasRowHeaders 
                 ? `auto repeat(${(columnHeaders?.length || data[0]?.length || 0)}, 1fr)`
                 : `repeat(${(columnHeaders?.length || data[0]?.length || 0)}, 1fr)`,
               gridTemplateRows: hasColumnHeaders 
                 ? `auto repeat(${data.length}, 1fr)`
                 : `repeat(${data.length}, 1fr)`,
               gap: '1px',
               width: '100%',
               height: '100%',
               fontSize: sizing.fontSize,
               lineHeight: sizing.lineHeight
             }}>

          {/* Empty corner cell if both headers exist */}
          {hasColumnHeaders && hasRowHeaders && (
            <div className="table-cell table-corner-cell"
                 style={{ 
                   backgroundColor: 'rgba(0,0,0,0.1)',
                   fontSize: sizing.headerFontSize,
                   fontWeight: 'bold'
                 }}>
            </div>
          )}

          {/* Column headers */}
          {hasColumnHeaders && columnHeaders?.map((header, index) => (
            <div key={`col-header-${index}`} 
                 className="table-cell table-header-cell table-column-header"
                 style={{ 
                   backgroundColor: 'rgba(0,0,0,0.1)',
                   fontSize: sizing.headerFontSize,
                   fontWeight: 'bold'
                 }}>
              {renderCellContent(header)}
            </div>
          ))}

          {/* Data rows with optional row headers */}
          {data.map((row, rowIndex) => (
            <React.Fragment key={`row-${rowIndex}`}>
              {/* Row header */}
              {hasRowHeaders && (
                <div className={`table-cell table-header-cell table-row-header table-row-${rowIndex % 2 === 0 ? 'even' : 'odd'}`}
                     style={{ 
                       backgroundColor: 'rgba(0,0,0,0.1)',
                       fontSize: sizing.headerFontSize,
                       fontWeight: 'bold'
                     }}>
                  {renderCellContent(rowHeaders?.[rowIndex] || '')}
                </div>
              )}
              
              {/* Data cells */}
              {row.map((cell, cellIndex) => (
                <div key={`cell-${rowIndex}-${cellIndex}`} 
                     className={`table-cell table-data-cell table-row-${rowIndex % 2 === 0 ? 'even' : 'odd'}`}
                     style={{
                       fontSize: sizing.fontSize,
                       lineHeight: sizing.lineHeight
                     }}>
                  {renderCellContent(cell)}
                </div>
              ))}
            </React.Fragment>
          ))}
        </div>
      </div>

      {metadata?.lessonLength && (
        <div className="slide-footer">
          <span className="lesson-length">{metadata.lessonLength}</span>
        </div>
      )}

      {pageNumber && (
        <div className="page-number">{pageNumber}</div>
      )}

      {headerContext && (
        <div className="header-context">{headerContext}</div>
      )}
      
      {metadata?.activityType && (
        <div className={`activity-type-label activity-type-${metadata.activityType.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}>
          {metadata.activityType}
        </div>
      )}
    </div>
  );
};

export default TableLayout;